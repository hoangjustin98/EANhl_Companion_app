import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getRoster } from "@/db/lineups";
import type { Roster } from "@/db/types";

import { queryKeys } from "./queryKeys";

export function useRoster(franchiseId: number, roster: Roster) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.roster(franchiseId, roster),
    queryFn: () => getRoster(db, franchiseId, roster),
  });
}
