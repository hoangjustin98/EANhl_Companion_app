import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getScouting } from "@/db/scouting";

import { queryKeys } from "./queryKeys";

export function useScouting(franchiseId: number) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.scouting(franchiseId),
    queryFn: () => getScouting(db, franchiseId),
  });
}
