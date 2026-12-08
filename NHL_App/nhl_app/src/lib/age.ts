// The same limits as the age CHECK in the database.
export const MIN_AGE = 15;
export const MAX_AGE = 99;

/** The error for an age typed in a form, or null when it's fine. A blank age is fine only when not required. */
export function validateAge(text: string, required: boolean): string | null {
  if (text.trim() === "") {
    return required ? `Age must be ${MIN_AGE}–${MAX_AGE}` : null;
  }
  const age = Number(text);
  return Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE ? null : `Age must be ${MIN_AGE}–${MAX_AGE}`;
}
