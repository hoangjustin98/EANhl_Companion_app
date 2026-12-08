import { parseWhole } from "./number";

/** The error for an overall typed in a form, or null when it's fine. */
export function validateOverall(text: string): string | null {
  return parseWhole(text, 0, 99) === null ? "Overall must be 0–99" : null;
}
