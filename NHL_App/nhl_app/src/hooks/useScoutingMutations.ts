import {
  addReminder,
  addScout,
  deleteReminder,
  moveScout,
  releaseScout,
  setReminderDone,
  setUpScouting,
  updateReminder,
  updateScout,
  type ReminderInput,
  type ScoutInput,
} from "@/db/scouting";
import type { ScoutingReminder } from "@/db/types";

import { useFranchiseMutation } from "./useFranchiseMutation";

export function useAddScout(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, input: ScoutInput) => addScout(db, franchiseId, input));
}

export function useUpdateScout(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { scoutId, input }: { scoutId: number; input: ScoutInput }) =>
    updateScout(db, scoutId, input),
  );
}

export function useMoveScout(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { scoutId, area }: { scoutId: number; area: string | null }) =>
    moveScout(db, scoutId, area),
  );
}

export function useReleaseScout(franchiseId: number) {
  return useFranchiseMutation(franchiseId, releaseScout);
}

export function useSetUpScouting(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db) => setUpScouting(db, franchiseId));
}

export function useAddReminder(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, input: ReminderInput) => addReminder(db, franchiseId, input));
}

export function useUpdateReminder(franchiseId: number) {
  return useFranchiseMutation(
    franchiseId,
    (db, { reminder, input }: { reminder: ScoutingReminder; input: ReminderInput }) =>
      updateReminder(db, reminder, input),
  );
}

export function useDeleteReminder(franchiseId: number) {
  return useFranchiseMutation(franchiseId, deleteReminder);
}

export function useSetReminderDone(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { reminderId, done }: { reminderId: number; done: boolean }) =>
    setReminderDone(db, reminderId, done),
  );
}
