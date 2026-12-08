/** The whole number typed in a form, or null when it's blank, not whole or out of range. */
export function parseWhole(text: string, min: number, max: number): number | null {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max ? value : null;
}
