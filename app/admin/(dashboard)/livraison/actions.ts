"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function numOrNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function zoneFields(formData: FormData) {
  return {
    name: String(formData.get("name") || "").trim(),
    fee: numOrNull(formData.get("fee")) ?? 0,
    delay_min: numOrNull(formData.get("delay_min")),
    delay_max: numOrNull(formData.get("delay_max")),
    free_above: numOrNull(formData.get("free_above")),
    position: numOrNull(formData.get("position")) ?? 0,
    is_active: formData.get("is_active") === "on",
  };
}

function refresh() {
  revalidatePath("/admin/livraison");
  revalidatePath("/personnaliser");
}

export async function createZone(formData: FormData) {
  const fields = zoneFields(formData);
  if (!fields.name) return;
  const supabase = createClient();
  await supabase.from("shipping_zones").insert({ ...fields, is_active: true });
  refresh();
}

export async function updateZone(zoneId: string, formData: FormData) {
  const fields = zoneFields(formData);
  if (!fields.name) return;
  const supabase = createClient();
  await supabase.from("shipping_zones").update(fields).eq("id", zoneId);
  refresh();
}

export async function deleteZone(zoneId: string) {
  const supabase = createClient();
  await supabase.from("shipping_zones").delete().eq("id", zoneId);
  refresh();
}
