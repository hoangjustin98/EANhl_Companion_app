/** The error for an overall typed in a form, or null when it's fine. */
export function validateOverall(text: string): string | null {
  const overall = Number(text);
  return text.trim() !== "" && Number.isInteger(overall) && overall >= 0 && overall <= 99
    ? null
    : "Overall must be 0–99";
}
