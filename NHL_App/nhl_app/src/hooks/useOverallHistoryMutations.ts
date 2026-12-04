import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { deleteOverallEntry } from "@/db/overallHistory";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useDeleteOverallEntry(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (entryId: number) => deleteOverallEntry(db, entryId),
    onSuccess: refresh,
  });
}
