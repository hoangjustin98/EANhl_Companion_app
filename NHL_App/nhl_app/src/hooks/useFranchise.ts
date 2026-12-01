import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getFranchise } from "@/db/franchises";

import { queryKeys } from "./queryKeys";

export function useFranchise(id: number) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.franchise(id),
    queryFn: () => getFranchise(db, id),
  });
}
