import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getOverallHistory } from "@/db/overallHistory";
import type { OverallOwner } from "@/db/types";

import { queryKeys } from "./queryKeys";

/** Past overalls of the player or prospect being edited; nothing loads while `owner` is null. */
export function useOverallHistory(franchiseId: number, owner: OverallOwner | null) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.overallHistory(franchiseId, owner),
    queryFn: () => (owner ? getOverallHistory(db, owner) : []),
    enabled: owner !== null,
  });
}
