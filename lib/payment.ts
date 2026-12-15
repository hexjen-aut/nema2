export type PaymentMethod = "rib" | "cod";

export const DEPOSIT_RATE = 0.4;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  rib: "Virement bancaire (RIB)",
  cod: "Paiement à la livraison",
};

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return value === "rib" || value === "cod";
}

// Virement : acompte de 40 % à la commande, solde à la livraison.
// Paiement à la livraison : rien avant, 100 % à la remise du colis.
export function computeDeposit(total: number, method: PaymentMethod) {
  return method === "rib" ? Math.round(total * DEPOSIT_RATE) : 0;
}

export type RibInfo = {
  bank: string;
  holder: string;
  rib: string;
  note: string;
};

export const RIB_SETTINGS_KEY = "payment_rib";

type SettingsReader = {
  from: (table: string) => any;
};

export async function getRibInfo(supabase: SettingsReader): Promise<RibInfo | null> {
  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", RIB_SETTINGS_KEY)
    .maybeSingle();
  const v = data?.value;
  if (!v || !v.rib) return null;
  return {
    bank: String(v.bank || ""),
    holder: String(v.holder || ""),
    rib: String(v.rib || ""),
    note: String(v.note || ""),
  };
}
