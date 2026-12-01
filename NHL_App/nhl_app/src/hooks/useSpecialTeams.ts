import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getSpecialTeams } from "@/db/lineups";
import type { Roster } from "@/db/types";

import { queryKeys } from "./queryKeys";

export function useSpecialTeams(franchiseId: number, roster: Roster) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.specialTeams(franchiseId, roster),
    queryFn: () => getSpecialTeams(db, franchiseId, roster),
  });
}
