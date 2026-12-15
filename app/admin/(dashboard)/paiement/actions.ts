"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { RIB_SETTINGS_KEY } from "@/lib/payment";

export async function saveRib(formData: FormData) {
  const supabase = createClient();
  const value = {
    bank: String(formData.get("bank") || "").trim(),
    holder: String(formData.get("holder") || "").trim(),
    rib: String(formData.get("rib") || "").trim(),
    note: String(formData.get("note") || "").trim(),
  };
  await supabase.from("settings").upsert({ key: RIB_SETTINGS_KEY, value });
  revalidatePath("/admin/paiement");
  revalidatePath("/compte/mes-commandes");
}
