import { createClient } from "@/lib/supabase/server";
import { updateOrderStatus, setOrderPaid, setTracking } from "./actions";
import { PAYMENT_METHOD_LABELS } from "@/lib/payment";
import { STATUSES } from "./statuses";
import OrderMessages from "@/components/OrderMessages";
import HelpTip from "@/components/admin/HelpTip";

const STATUS_LABELS: Record<string, string> = {
  nouvelle: "Nouvelle",
  en_cours: "En cours",
  fabrication: "Fabrication",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
};

export default async function CommandesPage() {
  const supabase = createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select(
      `id, order_number, total_amount, deposit_amount, deposit_paid, balance_paid, payment_method, shipping_fee, shipping_zone, carrier, tracking_number,
       status, comments, created_at,
       profiles ( full_name, phone, avatar_url ),
       addresses ( address, city, country ),
       order_items (
         quantity, unit_price,
         products ( name ),
         customizations (
           selected_option_ids,
           product_sizes ( name ),
           fallback_color:material_color_id ( name ),
           customization_colors ( position, material_colors ( name ) ),
           generated_images ( image_url, is_validated )
         )
       ),
       order_messages ( id, sender_role, body, created_at )`
    )
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-2xl">Commandes</h1>

      <div className="mt-6 space-y-4">
        {(orders || []).map((o: any) => {
          const item = o.order_items?.[0];
          const custom = item?.customizations;
          const image =
            custom?.generated_images?.find((g: any) => g.is_validated)?.image_url ||
            custom?.generated_images?.[0]?.image_url;
          const colorNames = (custom?.customization_colors?.length
            ? [...custom.customization_colors]
                .sort((a: any, b: any) => a.position - b.position)
                .map((cc: any) => cc.material_colors?.name)
            : [custom?.fallback_color?.name]
          ).filter(Boolean);

          return (
            <div
              key={o.id}
              className="grid gap-4 rounded-2xl border border-ink/10 bg-card p-5 md:grid-cols-[120px_1fr_auto]"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-linen">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt="Aperçu IA" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-ink/40">
                    Pas d'aperçu
                  </div>
                )}
              </div>

              <div className="text-sm">
                <p className="font-display text-lg">
                  Commande #{o.order_number} — {item?.products?.name || "—"}
                </p>
                <p className="mt-1 text-ink/60">
                  {o.profiles?.full_name || "Client"} · {o.profiles?.phone || "—"}
                </p>
                <p className="text-ink/60">
                  {o.addresses?.address}, {o.addresses?.city} {o.addresses?.country}
                </p>
                <p className="mt-2 text-ink/70">
                  Taille : {custom?.product_sizes?.name || "—"} · Couleur
                  {colorNames.length > 1 ? "s" : ""} :{" "}
                  {colorNames.length > 0 ? colorNames.join(" + ") : "—"}
                </p>
                {o.comments && (
                  <p className="mt-2 text-ink/50 italic">"{o.comments}"</p>
                )}
              </div>

              <div className="flex flex-col items-end justify-between gap-3">
                <div className="text-right text-sm">
                  <p className="font-display text-lg">
                    {Number(o.total_amount).toFixed(0)} DH
                  </p>
                  <p className="text-ink/50">
                    {PAYMENT_METHOD_LABELS[o.payment_method as "rib" | "cod"] || "—"}
                  </p>
                  <div className="mt-1 flex flex-wrap justify-end gap-2">
                    {Number(o.deposit_amount) > 0 && (
                      <form action={setOrderPaid.bind(null, o.id, "deposit_paid", !o.deposit_paid)}>
                        <button
                          type="submit"
                          className={`rounded-full px-3 py-1 text-xs ${
                            o.deposit_paid ? "bg-moss/15 text-moss" : "bg-ink/10 text-ink/60"
                          }`}
                        >
                          {o.deposit_paid
                            ? `Acompte reçu (${Number(o.deposit_amount).toFixed(0)} DH)`
                            : `Acompte attendu (${Number(o.deposit_amount).toFixed(0)} DH)`}
                        </button>
                      </form>
                    )}
                    <form action={setOrderPaid.bind(null, o.id, "balance_paid", !o.balance_paid)}>
                      <button
                        type="submit"
                        className={`rounded-full px-3 py-1 text-xs ${
                          o.balance_paid ? "bg-moss/15 text-moss" : "bg-ink/10 text-ink/60"
                        }`}
                      >
                        {o.balance_paid
                          ? "Solde encaissé"
                          : `Solde à encaisser (${(Number(o.total_amount) - (o.deposit_paid ? Number(o.deposit_amount) : 0)).toFixed(0)} DH)`}
                      </button>
                    </form>
                    <HelpTip text="Cliquez pour basculer : acompte reçu après vérification du virement, solde encaissé à la livraison." />
                  </div>
                </div>
                <form
                  action={updateOrderStatus.bind(null, o.id)}
                  className="flex items-center gap-2"
                >
                  <select
                    name="status"
                    defaultValue={o.status}
                    className="rounded-lg border border-ink/15 bg-linen px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-full bg-clay px-3 py-1 text-xs text-card hover:bg-ink transition-colors"
                  >
                    Mettre à jour
                  </button>
                  <HelpTip text="Change l'étape de la commande (nouvelle, en cours, fabrication, expédiée...). La cliente voit ce statut depuis son compte." />
                </form>
              </div>

              <div className="md:col-span-3 space-y-3">
                <p className="text-sm text-ink/60">
                  Livraison : {o.shipping_zone || "—"}
                  {o.shipping_zone
                    ? ` · ${Number(o.shipping_fee) > 0 ? `${Number(o.shipping_fee).toFixed(0)} DH` : "offerte"}`
                    : ""}
                </p>
                <form
                  action={setTracking.bind(null, o.id)}
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  <input
                    name="carrier"
                    defaultValue={o.carrier || ""}
                    placeholder="Transporteur"
                    className="rounded-lg border border-ink/15 bg-linen px-3 py-1.5"
                  />
                  <input
                    name="tracking_number"
                    defaultValue={o.tracking_number || ""}
                    placeholder="N° de suivi"
                    className="rounded-lg border border-ink/15 bg-linen px-3 py-1.5"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-ink/60">
                    <input type="checkbox" name="notify" /> Prévenir la cliente par email
                  </label>
                  <button
                    type="submit"
                    className="rounded-full bg-clay px-3 py-1 text-xs text-card hover:bg-ink transition-colors"
                  >
                    Enregistrer le suivi
                  </button>
                  <HelpTip text="Renseignez le transporteur et le numéro de suivi quand la commande part. Cochez la case pour envoyer ces informations à la cliente par email ; elle les voit aussi dans « Mes commandes »." />
                </form>
                <OrderMessages
                  orderId={o.id}
                  role="admin"
                  messages={(o.order_messages || []).slice().sort(
                    (a: any, b: any) =>
                      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                  )}
                />
              </div>
            </div>
          );
        })}

        {(orders || []).length === 0 && (
          <p className="rounded-2xl border border-ink/10 bg-card p-6 text-center text-sm text-ink/40">
            Aucune commande pour le moment.
          </p>
        )}
      </div>
    </div>
  );
}
