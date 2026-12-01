import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getRosterCounts } from "@/db/franchises";

import { queryKeys } from "./queryKeys";

export function useRosterCounts(franchiseId: number) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.rosterCounts(franchiseId),
    queryFn: () => getRosterCounts(db, franchiseId),
  });
}
