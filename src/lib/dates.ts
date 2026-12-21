const TZ = "Europe/Copenhagen";

const MONTHS = [
  "januar", "februar", "marts", "april", "maj", "juni",
  "juli", "august", "september", "oktober", "november", "december",
];
const MONTHS_SHORT = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];

/** Dagens dato i Danmark som YYYY-MM-DD */
export function todayStr(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(new Date());
}

export function currentMonth(): string {
  return todayStr().slice(0, 7);
}

export function isValidDate(d: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(d + "T12:00:00Z");
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
}

export function isValidMonth(m: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
}

export function monthStart(m: string): string {
  return `${m}-01`;
}

export function monthEnd(m: string): string {
  const [y, mm] = m.split("-").map(Number);
  const last = new Date(Date.UTC(y, mm, 0)).getUTCDate();
  return `${m}-${String(last).padStart(2, "0")}`;
}

export function shiftMonth(m: string, delta: number): string {
  const [y, mm] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mm - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(m: string): string {
  const [y, mm] = m.split("-").map(Number);
  return `${MONTHS[mm - 1]} ${y}`;
}

export function monthName(m: string): string {
  return MONTHS[Number(m.split("-")[1]) - 1];
}

/** "21. dec." eller "i dag" / "i går" */
export function formatDay(d: string): string {
  const today = todayStr();
  if (d === today) return "i dag";
  const y = new Date(today + "T12:00:00Z");
  y.setUTCDate(y.getUTCDate() - 1);
  if (d === y.toISOString().slice(0, 10)) return "i går";
  const [yy, mm, dd] = d.split("-").map(Number);
  const sameYear = today.startsWith(String(yy));
  return `${dd}. ${MONTHS_SHORT[mm - 1]}${sameYear ? "" : " " + yy}`;
}

export function daysBetween(a: string, b: string): number {
  return Math.round(
    (new Date(b + "T12:00:00Z").getTime() - new Date(a + "T12:00:00Z").getTime()) / 86400000,
  );
}
