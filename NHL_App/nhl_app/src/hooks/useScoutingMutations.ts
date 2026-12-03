import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import {
  addReminder,
  addScout,
  deleteReminder,
  moveScout,
  releaseScout,
  setReminderDone,
  setUpScouting,
  startNewSeason,
  updateReminder,
  updateScout,
  type ReminderInput,
  type ScoutInput,
} from "@/db/scouting";
import type { ScoutingReminder } from "@/db/types";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useAddScout(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: (input: ScoutInput) => addScout(db, franchiseId, input), onSuccess: refresh });
}

export function useUpdateScout(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ scoutId, input }: { scoutId: number; input: ScoutInput }) => updateScout(db, scoutId, input),
    onSuccess: refresh,
  });
}

export function useMoveScout(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ scoutId, area }: { scoutId: number; area: string | null }) => moveScout(db, scoutId, area),
    onSuccess: refresh,
  });
}

export function useReleaseScout(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: (scoutId: number) => releaseScout(db, scoutId), onSuccess: refresh });
}

export function useSetUpScouting(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: () => setUpScouting(db, franchiseId), onSuccess: refresh });
}

export function useAddReminder(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: (input: ReminderInput) => addReminder(db, franchiseId, input), onSuccess: refresh });
}

export function useUpdateReminder(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ reminder, input }: { reminder: ScoutingReminder; input: ReminderInput }) =>
      updateReminder(db, reminder, input),
    onSuccess: refresh,
  });
}

export function useDeleteReminder(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: (reminderId: number) => deleteReminder(db, reminderId), onSuccess: refresh });
}

export function useSetReminderDone(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ reminderId, done }: { reminderId: number; done: boolean }) => setReminderDone(db, reminderId, done),
    onSuccess: refresh,
  });
}

export function useStartNewSeason(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({ mutationFn: () => startNewSeason(db, franchiseId), onSuccess: refresh });
}
