import { createClient } from "@/lib/supabase/server";
import HelpTip from "@/components/admin/HelpTip";
import { createZone, updateZone, deleteZone } from "./actions";

const input = "w-full rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm";

function ZoneFields({ zone }: { zone?: any }) {
  return (
    <>
      <input name="name" required placeholder="Zone (ex: Casablanca)" defaultValue={zone?.name} className={input} />
      <input name="fee" type="number" min={0} step="1" placeholder="Frais (DH)" defaultValue={zone?.fee ?? 0} className={input} />
      <input name="delay_min" type="number" min={0} placeholder="Délai min (j)" defaultValue={zone?.delay_min ?? ""} className={input} />
      <input name="delay_max" type="number" min={0} placeholder="Délai max (j)" defaultValue={zone?.delay_max ?? ""} className={input} />
      <input name="free_above" type="number" min={0} step="1" placeholder="Offerte dès (DH)" defaultValue={zone?.free_above ?? ""} className={input} />
      <input name="position" type="number" placeholder="Ordre" defaultValue={zone?.position ?? 0} className={input} />
    </>
  );
}

export default async function LivraisonPage() {
  const supabase = createClient();
  const { data: zones } = await supabase
    .from("shipping_zones")
    .select("id, name, fee, delay_min, delay_max, free_above, position, is_active")
    .order("position", { ascending: true });

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <h1 className="font-display text-2xl">Livraison</h1>
        <HelpTip text="Chaque zone a ses frais et son délai de transport. La cliente choisit sa zone à la commande ; les frais s'ajoutent au total. Sans aucune zone, la livraison n'est pas facturée." />
      </div>
      <p className="mt-1 text-sm text-ink/60">
        Le délai de transport s'ajoute au délai de fabrication du produit. « Offerte dès » rend la
        livraison gratuite au-delà d'un montant de commande.
      </p>

      <form
        action={createZone}
        className="mt-6 grid gap-3 rounded-2xl border border-ink/10 bg-card p-5 sm:grid-cols-2 md:grid-cols-4"
      >
        <ZoneFields />
        <button type="submit" className="h-fit rounded-lg bg-clay px-4 py-2 text-sm text-card hover:bg-ink transition-colors">
          Ajouter la zone
        </button>
      </form>

      <div className="mt-6 space-y-4">
        {(zones || []).map((z: any) => (
          <div key={z.id} className="rounded-2xl border border-ink/10 bg-card p-5">
            <form action={updateZone.bind(null, z.id)} className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              <ZoneFields zone={z} />
              <label className="flex items-center gap-2 text-sm text-ink/70">
                <input type="checkbox" name="is_active" defaultChecked={z.is_active} />
                Active
              </label>
              <button type="submit" className="h-fit rounded-full bg-clay px-4 py-2 text-xs text-card hover:bg-ink transition-colors">
                Enregistrer
              </button>
            </form>
            <form action={deleteZone.bind(null, z.id)} className="mt-2">
              <button type="submit" className="text-xs text-ink/40 hover:text-red-700">
                Supprimer la zone
              </button>
            </form>
          </div>
        ))}
        {(zones || []).length === 0 && (
          <p className="rounded-2xl border border-ink/10 bg-card p-6 text-center text-sm text-ink/40">
            Aucune zone pour le moment — la livraison n'est pas facturée.
          </p>
        )}
      </div>
    </div>
  );
}
