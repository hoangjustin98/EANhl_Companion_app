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

import { useFranchiseMutation } from "./useFranchiseMutation";

export function useAddPlayer(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { roster, input }: { roster: Roster; input: PlayerInput }) =>
    addPlayer(db, franchiseId, roster, input),
  );
}

export function useUpdatePlayer(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { player, input }: { player: Player; input: PlayerInput }) =>
    updatePlayer(db, player, input),
  );
}

export function useReleasePlayer(franchiseId: number) {
  return useFranchiseMutation(franchiseId, releasePlayer);
}

export function useTransferPlayer(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { player, toRoster }: { player: Player; toRoster: Roster }) =>
    transferPlayer(db, player, toRoster),
  );
}

export function useMovePlayer(franchiseId: number) {
  return useFranchiseMutation(
    franchiseId,
    (db, { players, playerId, target }: { players: Player[]; playerId: number; target: MoveTarget }) =>
      applyPlacements(db, planMove(players, playerId, target)),
  );
}
