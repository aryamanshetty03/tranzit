export type Mode = "AUTO" | "BIKE" | "BUS";

export function estimatePrice(mode: Mode, km: number): number {
  if (mode === "AUTO") return 30 + 15 * km;
  if (mode === "BIKE") return 15 + 8 * km;
  return 10;
}
