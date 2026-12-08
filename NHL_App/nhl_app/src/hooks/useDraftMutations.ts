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

import { useFranchiseMutation } from "./useFranchiseMutation";

export function useSetLeagueSize(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, leagueSize: LeagueSize) => setLeagueSize(db, franchiseId, leagueSize));
}

export function useAddDraftClass(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, label: string) => addDraftClass(db, franchiseId, label));
}

export function useRenameDraftClass(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { classId, label }: { classId: number; label: string }) =>
    renameDraftClass(db, classId, label),
  );
}

export function useDeleteDraftClass(franchiseId: number) {
  return useFranchiseMutation(franchiseId, deleteDraftClass);
}

export function useAddPick(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { classId, input }: { classId: number; input: PickInput }) =>
    addPick(db, classId, input),
  );
}

export function useUpdatePick(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { pickId, input }: { pickId: number; input: PickInput }) =>
    updatePick(db, pickId, input),
  );
}

export function useAddProspect(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { classId, input }: { classId: number; input: ProspectInput }) =>
    addProspect(db, classId, input),
  );
}

export function useUpdateProspect(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { prospectId, input }: { prospectId: number; input: ProspectInput }) =>
    updateProspect(db, prospectId, input),
  );
}

export function useDeleteProspect(franchiseId: number) {
  return useFranchiseMutation(franchiseId, deleteProspect);
}

export function useSignProspect(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { prospect, roster }: { prospect: Prospect; roster: Roster }) =>
    signProspect(db, franchiseId, prospect, roster),
  );
}

export function useDeletePick(franchiseId: number) {
  return useFranchiseMutation(franchiseId, deletePick);
}
