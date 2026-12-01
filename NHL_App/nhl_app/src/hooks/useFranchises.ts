import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { listFranchises } from "@/db/franchises";

import { queryKeys } from "./queryKeys";

export function useFranchises() {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.franchises,
    queryFn: () => listFranchises(db),
  });
}
