export type ShippingZone = {
  id: string;
  name: string;
  fee: number;
  delay_min: number | null;
  delay_max: number | null;
  free_above: number | null;
};

export function computeShippingFee(zone: ShippingZone | null | undefined, subtotal: number) {
  if (!zone) return 0;
  if (zone.free_above != null && subtotal >= Number(zone.free_above)) return 0;
  return Number(zone.fee);
}

export function formatDelay(zone: Pick<ShippingZone, "delay_min" | "delay_max">) {
  const { delay_min: min, delay_max: max } = zone;
  if (min != null && max != null) return min === max ? `${min} j` : `${min} à ${max} j`;
  if (max != null) return `jusqu'à ${max} j`;
  if (min != null) return `à partir de ${min} j`;
  return null;
}
