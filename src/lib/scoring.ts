// Ren beregningslogik – bruges både på serveren og i log-formularen (forhåndsvisning).
import type { Intensity, Unit } from "./types";

export const INTENSITIES: Intensity[] = ["let", "moderat", "haard"];

export const INTENSITY_LABELS: Record<Intensity, string> = {
  let: "Let",
  moderat: "Moderat",
  haard: "Hård",
};

export function unitLabel(unit: Unit, amount = 2): string {
  if (unit === "km") return "km";
  if (unit === "min") return "min";
  return amount === 1 ? "gang" : "gange";
}

export function ruleLabel(unit: Unit, pointsPerUnit: number): string {
  const per = unit === "km" ? "km" : unit === "min" ? "min" : "gang";
  return `${formatNumber(pointsPerUnit)} pt/${per}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString("da-DK", { maximumFractionDigits: 2 });
}

export function calcRawPoints(
  type: { pointsPerUnit: number; intensityEnabled: boolean },
  amount: number,
  intensity: Intensity | null,
  intensityMultipliers: Record<Intensity, number>,
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const mult = type.intensityEnabled ? intensityMultipliers[intensity ?? "moderat"] ?? 1 : 1;
  return Math.round(amount * type.pointsPerUnit * mult);
}

/** Omtrentlige point pr. time – hjælper admins med at holde aktiviteterne fair i forhold til hinanden */
export function pointsPerHour(
  type: { unit: Unit; pointsPerUnit: number; intensityEnabled: boolean; typicalKmh: number | null },
  intensityMultipliers: Record<Intensity, number>,
): string | null {
  let base: number | null = null;
  if (type.unit === "min") base = type.pointsPerUnit * 60;
  if (type.unit === "km" && type.typicalKmh) base = type.pointsPerUnit * type.typicalKmh;
  if (base === null) return null;
  if (!type.intensityEnabled) return `≈ ${Math.round(base)} pt/time`;
  const lo = Math.round(base * intensityMultipliers.let);
  const hi = Math.round(base * intensityMultipliers.haard);
  return `≈ ${lo}–${hi} pt/time`;
}

export function parseAmount(raw: FormDataEntryValue | null): number {
  if (typeof raw !== "string") return NaN;
  return Number(raw.trim().replace(",", "."));
}
