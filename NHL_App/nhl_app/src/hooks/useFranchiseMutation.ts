import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";

import { queryKeys } from "./queryKeys";

/** Runs a write to a franchise, then refetches everything loaded for it. */
export function useFranchiseMutation<TInput = void, TResult = void>(
  franchiseId: number,
  write: (db: SQLiteDatabase, input: TInput) => Promise<TResult>,
) {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TInput) => write(db, input),
    // Returned so the mutation stays pending until the new data has loaded.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.franchise(franchiseId) }),
  });
}
