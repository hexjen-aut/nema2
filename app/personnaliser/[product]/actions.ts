"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendOrderConfirmationEmail, sendAdminNewOrderEmail } from "@/lib/email/send";
import { computeShippingFee, type ShippingZone } from "@/lib/shipping";
import { computeDeposit, getRibInfo, isPaymentMethod, type PaymentMethod } from "@/lib/payment";

type SubmitOrderInput = {
  productId: string;
  materialId: string | null;
  materialColorIds: string[];
  sizeId: string | null;
  optionIds: string[];
  totalPrice: number;
  quantity: number;
  paymentMethod: PaymentMethod;
  zoneId: string | null;
  comments: string;
  address: {
    label: string;
    address: string;
    city: string;
    country: string;
  };
  generatedImageUrl: string | null;
};

export async function submitOrder(input: SubmitOrderInput) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/compte/connexion");

  if (!isPaymentMethod(input.paymentMethod)) {
    return { error: "Veuillez choisir un mode de paiement." };
  }

  // Zone de livraison : vérifiée avant toute écriture.
  const { data: zones } = await supabase
    .from("shipping_zones")
    .select("id, name, fee, delay_min, delay_max, free_above")
    .eq("is_active", true);
  const zone = ((zones || []) as ShippingZone[]).find((z) => z.id === input.zoneId) || null;
  if ((zones || []).length > 0 && !zone) {
    return { error: "Veuillez choisir une zone de livraison." };
  }


  if (!input.materialId || input.materialColorIds.length === 0) {
    return { error: "Veuillez choisir un fil et au moins une couleur avant de valider." };
  }

  // 1. Enregistre la personnalisation
  // status: 'validated' correspond à la contrainte réelle sur nema.customizations
  // ('draft' | 'previewed' | 'validated'). material_color_id garde la première
  // couleur choisie pour compatibilité avec le code existant ; la liste
  // complète est dans customization_colors.
  const { data: customization, error: customError } = await supabase
    .from("customizations")
    .insert({
      user_id: user.id,
      product_id: input.productId,
      material_id: input.materialId,
      material_color_id: input.materialColorIds[0],
      size_id: input.sizeId,
      selected_option_ids: input.optionIds,
      total_price: input.totalPrice,
      status: input.generatedImageUrl ? "previewed" : "validated",
    })
    .select("id")
    .single();

  if (customError || !customization) {
    console.error("[submitOrder] erreur customization:", customError?.message);
    return { error: "Impossible d'enregistrer la personnalisation." };
  }

  const { error: colorsError } = await supabase.from("customization_colors").insert(
    input.materialColorIds.map((materialColorId, position) => ({
      customization_id: customization.id,
      material_color_id: materialColorId,
      position,
    }))
  );

  if (colorsError) {
    console.error("[submitOrder] erreur customization_colors:", colorsError.message);
    return { error: "Impossible d'enregistrer les couleurs choisies." };
  }

  // 2. Aperçu IA (obligatoire côté UI, donc généralement toujours présent ici)
  if (input.generatedImageUrl) {
    const { error: imageError } = await supabase.from("generated_images").insert({
      customization_id: customization.id,
      image_url: input.generatedImageUrl,
      is_validated: true,
    });

    if (imageError) {
      console.error("[submitOrder] erreur generated_images:", imageError.message);
      return { error: "Impossible d'enregistrer l'aperçu généré." };
    }

    await supabase
      .from("customizations")
      .update({ status: "validated" })
      .eq("id", customization.id);
  }

  // 3. Adresse de livraison
  const { data: address, error: addressError } = await supabase
    .from("addresses")
    .insert({
      user_id: user.id,
      label: input.address.label || "Domicile",
      address: input.address.address,
      city: input.address.city,
      country: input.address.country,
      is_default: true,
    })
    .select("id")
    .single();

  if (addressError || !address) {
    console.error("[submitOrder] erreur address:", addressError?.message);
    return { error: "Impossible d'enregistrer l'adresse de livraison." };
  }

  // 4. Commande — les frais de livraison sont recalculés côté serveur.
  const subtotal = input.totalPrice * input.quantity;
  const shippingFee = computeShippingFee(zone, subtotal);
  const totalAmount = subtotal + shippingFee;
  const depositAmount = computeDeposit(totalAmount, input.paymentMethod);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      address_id: address.id,
      total_amount: totalAmount,
      deposit_amount: depositAmount,
      payment_method: input.paymentMethod,
      shipping_fee: shippingFee,
      shipping_zone: zone?.name ?? null,
      deposit_paid: false,
      balance_paid: false,
      status: "nouvelle",
      comments: input.comments,
      customer_email: user.email,
    })
    .select("id, order_number")
    .single();

  if (orderError || !order) {
    console.error("[submitOrder] erreur order:", orderError?.message);
    return { error: "Impossible de créer la commande." };
  }

  // 5. Article de commande
  const { error: itemError } = await supabase.from("order_items").insert({
    order_id: order.id,
    customization_id: customization.id,
    product_id: input.productId,
    quantity: input.quantity,
    unit_price: input.totalPrice,
  });

  if (itemError) {
    console.error("[submitOrder] erreur order_items:", itemError.message);
    return { error: "Impossible d'ajouter l'article à la commande." };
  }

  // 6. Emails (confirmation client + notification admin) — ne bloquent jamais la commande.
  try {
    const [{ data: product }, { data: profile }] = await Promise.all([
      supabase.from("products").select("name").eq("id", input.productId).single(),
      supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    ]);
    const productName = product?.name || "votre création";

    if (user.email) {
      await sendOrderConfirmationEmail({
        to: user.email,
        orderNumber: order.order_number,
        productName,
        totalAmount,
        paymentMethod: input.paymentMethod,
        depositAmount,
        rib: input.paymentMethod === "rib" ? await getRibInfo(supabase) : null,
        shippingZone: zone?.name ?? null,
        shippingFee,
      });
    }
    await sendAdminNewOrderEmail({
      orderNumber: order.order_number,
      customerName: profile?.full_name || null,
      productName,
      totalAmount,
    });
  } catch (emailError) {
    console.error("[submitOrder] erreur envoi email:", emailError);
  }

  redirect("/compte/mes-commandes");
}
