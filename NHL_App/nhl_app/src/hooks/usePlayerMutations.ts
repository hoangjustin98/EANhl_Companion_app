import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import {
  addPlayer,
  applyPlacements,
  releasePlayer,
  transferPlayer,
  updatePlayer,
  type PlayerInput,
} from "@/db/players";
import type { Player, Roster } from "@/db/types";
import { planMove, type MoveTarget } from "@/lib/lineupMoves";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useAddPlayer(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ roster, input }: { roster: Roster; input: PlayerInput }) =>
      addPlayer(db, franchiseId, roster, input),
    onSuccess: refresh,
  });
}

export function useUpdatePlayer(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ player, input }: { player: Player; input: PlayerInput }) =>
      updatePlayer(db, player, input),
    onSuccess: refresh,
  });
}

export function useReleasePlayer(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (playerId: number) => releasePlayer(db, playerId),
    onSuccess: refresh,
  });
}

export function useTransferPlayer(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ player, toRoster }: { player: Player; toRoster: Roster }) => transferPlayer(db, player, toRoster),
    onSuccess: refresh,
  });
}

export function useMovePlayer(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ players, playerId, target }: { players: Player[]; playerId: number; target: MoveTarget }) =>
      applyPlacements(db, planMove(players, playerId, target)),
    onSuccess: refresh,
  });
}
