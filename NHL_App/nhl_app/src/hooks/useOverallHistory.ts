import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getOverallHistory } from "@/db/overallHistory";
import type { OverallEntry, OverallOwner } from "@/db/types";

import { queryKeys } from "./queryKeys";
import { useDeleteOverallEntry } from "./useOverallHistoryMutations";

/** Past overalls of the player or prospect being edited; nothing loads while `owner` is null. */
export function useOverallHistory(franchiseId: number, owner: OverallOwner | null) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.overallHistory(franchiseId, owner),
    queryFn: () => (owner ? getOverallHistory(db, owner) : []),
    enabled: owner !== null,
  });
}

/** The past overalls for a form, and a way to remove one. */
export function useOverallHistoryEditor(
  franchiseId: number,
  owner: OverallOwner | null,
  onError: (error: Error) => void,
) {
  const history = useOverallHistory(franchiseId, owner);
  const deleteEntry = useDeleteOverallEntry(franchiseId);
  return {
    entries: history.data ?? [],
    remove: (entry: OverallEntry) => deleteEntry.mutate(entry.id, { onError }),
  };
}
