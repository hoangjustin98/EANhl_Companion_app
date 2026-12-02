import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import {
  addDraftClass,
  addPick,
  addProspect,
  deleteDraftClass,
  deletePick,
  deleteProspect,
  renameDraftClass,
  signProspect,
  updatePick,
  updateProspect,
  type PickInput,
  type ProspectInput,
} from "@/db/drafts";
import { setLeagueSize } from "@/db/franchises";
import type { LeagueSize, Prospect, Roster } from "@/db/types";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useSetLeagueSize(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (leagueSize: LeagueSize) => setLeagueSize(db, franchiseId, leagueSize),
    onSuccess: refresh,
  });
}

export function useAddDraftClass(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (label: string) => addDraftClass(db, franchiseId, label),
    onSuccess: refresh,
  });
}

export function useRenameDraftClass(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ classId, label }: { classId: number; label: string }) => renameDraftClass(db, classId, label),
    onSuccess: refresh,
  });
}

export function useDeleteDraftClass(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (classId: number) => deleteDraftClass(db, classId),
    onSuccess: refresh,
  });
}

export function useAddPick(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ classId, input }: { classId: number; input: PickInput }) => addPick(db, classId, input),
    onSuccess: refresh,
  });
}

export function useUpdatePick(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ pickId, input }: { pickId: number; input: PickInput }) => updatePick(db, pickId, input),
    onSuccess: refresh,
  });
}

export function useAddProspect(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ classId, input }: { classId: number; input: ProspectInput }) => addProspect(db, classId, input),
    onSuccess: refresh,
  });
}

export function useUpdateProspect(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ prospectId, input }: { prospectId: number; input: ProspectInput }) =>
      updateProspect(db, prospectId, input),
    onSuccess: refresh,
  });
}

export function useDeleteProspect(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (prospectId: number) => deleteProspect(db, prospectId),
    onSuccess: refresh,
  });
}

export function useSignProspect(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ prospect, roster }: { prospect: Prospect; roster: Roster }) =>
      signProspect(db, franchiseId, prospect, roster),
    onSuccess: refresh,
  });
}

export function useDeletePick(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (pickId: number) => deletePick(db, pickId),
    onSuccess: refresh,
  });
}
