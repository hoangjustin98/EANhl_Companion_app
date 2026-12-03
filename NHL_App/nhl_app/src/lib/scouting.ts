import type { ScoutGrade, ScoutingReminder } from "@/db/types";

export const MAX_SCOUTS = 20;

export const SCOUT_GRADES: readonly ScoutGrade[] = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-"];

/** The game's scouting regions and the areas a scout can be assigned to in each, in the game's menu order. */
export const SCOUTING_REGIONS: readonly { region: string; areas: readonly string[] }[] = [
  { region: "Rest of the World", areas: ["Rest of the World"] },
  { region: "Russia", areas: ["Russia"] },
  { region: "Nordic", areas: ["Allsvenskan", "Liiga", "SHL"] },
  { region: "Europe", areas: ["ICE", "Extraliga", "NLA", "DEL"] },
  { region: "USA", areas: ["East", "Central", "West"] },
  { region: "CHL", areas: ["QMJHL", "OHL", "WHL"] },
];

export const SCOUTING_AREAS: readonly string[] = SCOUTING_REGIONS.flatMap((r) => r.areas);

export const DEFAULT_REMINDERS: readonly { date: string; endDate: string | null; label: string; isFinal: boolean }[] = [
  { date: "09-13", endDate: "10-01", label: "Scouting update", isFinal: false },
  { date: "10-01", endDate: "11-10", label: "Scouting update", isFinal: false },
  { date: "11-10", endDate: "01-23", label: "Scouting update", isFinal: false },
  { date: "01-23", endDate: "05-31", label: "Scouting update", isFinal: false },
  { date: "05-31", endDate: "06-20", label: "Check rescout", isFinal: false },
  { date: "06-20", endDate: null, label: "Last day", isFinal: true },
];

/** Scouting stops for the season on this in-game date; no reminder can start or end after it. */
export const SCOUTING_SEASON_END = "06-20";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The game's season runs July to June. */
export const SEASON_MONTHS: readonly number[] = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6];

export function monthName(month: number): string {
  return MONTHS[month - 1];
}

/** Days in an in-game month; February allows 29 since the year isn't known. */
export function daysInMonth(month: number): number {
  return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

export function toReminderDate(month: number, day: number): string {
  return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseReminderDate(date: string): { month: number; day: number } {
  const [month, day] = date.split("-").map(Number);
  return { month, day };
}

/** "09-13" → "Sep 13". */
export function formatReminderDate(date: string): string {
  const { month, day } = parseReminderDate(date);
  return `${monthName(month)} ${day}`;
}

/** "09-13" + "10-01" → "Sep 13 – Oct 1"; just the start when there's no end. */
export function formatReminderRange(date: string, endDate: string | null): string {
  return endDate ? `${formatReminderDate(date)} – ${formatReminderDate(endDate)}` : formatReminderDate(date);
}

/** Sort key placing a date within the July-to-June season. */
export function seasonKey(date: string): number {
  const { month, day } = parseReminderDate(date);
  return SEASON_MONTHS.indexOf(month) * 100 + day;
}

export function seasonSort<T extends { date: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => seasonKey(a.date) - seasonKey(b.date));
}

/** The first unchecked reminder in season order, or null when all are done. */
export function nextReminder(reminders: readonly ScoutingReminder[]): ScoutingReminder | null {
  return seasonSort(reminders).find((r) => !r.done) ?? null;
}
