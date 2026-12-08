import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import {
  createFranchise,
  deleteFranchise,
  setFranchiseNotes,
  startNewSeason,
  updateFranchise,
  type FranchiseInput,
} from "@/db/franchises";

import { queryKeys } from "./queryKeys";
import { useFranchiseMutation } from "./useFranchiseMutation";

/** Refetches the franchise list and everything loaded for any franchise. */
function useRefreshFranchises() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.franchises });
}

export function useCreateFranchise() {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchises();
  return useMutation({
    mutationFn: (input: FranchiseInput) => createFranchise(db, input),
    onSuccess: refresh,
  });
}

export function useUpdateFranchise() {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchises();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: FranchiseInput }) => updateFranchise(db, id, input),
    onSuccess: refresh,
  });
}

export function useSetFranchiseNotes(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, notes: string) => setFranchiseNotes(db, franchiseId, notes));
}

export function useStartNewSeason(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db) => startNewSeason(db, franchiseId));
}

export function useDeleteFranchise() {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchises();
  return useMutation({
    mutationFn: (id: number) => deleteFranchise(db, id),
    onSuccess: refresh,
  });
}
