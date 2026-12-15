"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { STATUSES } from "./statuses";
import { sendOrderStatusUpdateEmail, sendOrderTrackingEmail } from "@/lib/email/send";

const STATUS_LABELS: Record<string, string> = {
  nouvelle: "Nouvelle",
  en_cours: "En cours",
  fabrication: "Fabrication",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
};

export async function updateOrderStatus(orderId: string, formData: FormData) {
  const status = String(formData.get("status") || "");
  if (!STATUSES.includes(status as any)) return;

  const supabase = createClient();
  const { data: order } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select("order_number, customer_email")
    .single();
  revalidatePath("/admin/commandes");

  if (order?.customer_email) {
    try {
      await sendOrderStatusUpdateEmail({
        to: order.customer_email,
        orderNumber: order.order_number,
        statusLabel: STATUS_LABELS[status] || status,
      });
    } catch (err) {
      console.error("[updateOrderStatus] erreur envoi email:", err);
    }
  }
}

export async function setOrderPaid(
  orderId: string,
  field: "deposit_paid" | "balance_paid",
  value: boolean
) {
  if (field !== "deposit_paid" && field !== "balance_paid") return;
  const supabase = createClient();
  await supabase.from("orders").update({ [field]: value }).eq("id", orderId);
  revalidatePath("/admin/commandes");
}

export async function setTracking(orderId: string, formData: FormData) {
  const carrier = String(formData.get("carrier") || "").trim() || null;
  const trackingNumber = String(formData.get("tracking_number") || "").trim() || null;
  const notify = formData.get("notify") === "on";

  const supabase = createClient();
  const { data: order } = await supabase
    .from("orders")
    .update({ carrier, tracking_number: trackingNumber })
    .eq("id", orderId)
    .select("order_number, customer_email")
    .single();
  revalidatePath("/admin/commandes");

  if (notify && order?.customer_email) {
    try {
      await sendOrderTrackingEmail({
        to: order.customer_email,
        orderNumber: order.order_number,
        carrier,
        trackingNumber,
      });
    } catch (err) {
      console.error("[setTracking] erreur envoi email:", err);
    }
  }
}
