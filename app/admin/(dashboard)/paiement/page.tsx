import { createClient } from "@/lib/supabase/server";
import { getRibInfo } from "@/lib/payment";
import HelpTip from "@/components/admin/HelpTip";
import { saveRib } from "./actions";

export default async function PaiementPage() {
  const supabase = createClient();
  const rib = await getRibInfo(supabase);

  const inputClass = "mt-1 w-full rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm";

  return (
    <div>
      <h1 className="font-display text-2xl">Paiement</h1>
      <p className="mt-1 text-sm text-ink/60">
        Deux modes sont proposés aux clientes : le virement (RIB, acompte de 40 %) et le
        paiement à la livraison (100 % à la remise).
      </p>

      <form action={saveRib} className="mt-6 max-w-lg space-y-4 rounded-2xl border border-ink/10 bg-card p-6">
        <div className="flex items-center gap-1.5">
          <p className="font-display text-lg">Coordonnées bancaires (RIB)</p>
          <HelpTip text="Ces informations s'affichent à la cliente dans « Mes commandes » et dans l'email de confirmation quand elle choisit le virement." />
        </div>

        <div>
          <label className="text-sm text-ink/70">Banque</label>
          <input name="bank" defaultValue={rib?.bank || ""} className={inputClass} />
        </div>
        <div>
          <label className="text-sm text-ink/70">Titulaire du compte</label>
          <input name="holder" defaultValue={rib?.holder || ""} className={inputClass} />
        </div>
        <div>
          <label className="text-sm text-ink/70">RIB / IBAN</label>
          <input name="rib" required defaultValue={rib?.rib || ""} className={inputClass} />
        </div>
        <div>
          <label className="text-sm text-ink/70">Message complémentaire (optionnel)</label>
          <textarea name="note" rows={2} defaultValue={rib?.note || ""} className={inputClass} />
        </div>

        <button
          type="submit"
          className="rounded-full bg-clay px-6 py-2.5 text-sm text-card hover:bg-ink transition-colors"
        >
          Enregistrer
        </button>
        {!rib && (
          <p className="text-xs text-ink/50">
            Tant que le RIB n'est pas renseigné, les clientes qui choisissent le virement sont
            invitées à vous écrire pour l'obtenir.
          </p>
        )}
      </form>
    </div>
  );
}
