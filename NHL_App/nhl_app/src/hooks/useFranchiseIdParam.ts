import { useGlobalSearchParams } from "expo-router";

/**
 * The franchise id from the current URL, or null if it isn't a positive whole number. Reads the
 * whole URL because a tab opened from the tab bar doesn't get its parent's route params.
 */
export function useFranchiseIdParam(): number | null {
  const { franchiseId } = useGlobalSearchParams<{ franchiseId: string }>();
  const id = Number(franchiseId);
  return Number.isInteger(id) && id > 0 ? id : null;
}
