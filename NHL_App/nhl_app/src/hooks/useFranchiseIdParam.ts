import { useLocalSearchParams } from "expo-router";

/** The franchise id from the franchise route, or null if it isn't a positive whole number. */
export function useFranchiseIdParam(): number | null {
  const { franchiseId } = useLocalSearchParams<{ franchiseId: string }>();
  const id = Number(franchiseId);
  return Number.isInteger(id) && id > 0 ? id : null;
}
