import type { LeagueSize, Position, PotentialConfidence, Prospect } from "@/db/types";

import { positionGroup, type PositionGroup } from "./lineupMoves";

export const DRAFT_ROUNDS = 7;

export type RoundPick = { round: number; pick: number };

export function maxPick(leagueSize: LeagueSize): number {
  return DRAFT_ROUNDS * leagueSize;
}

/** Splits an overall pick into its round and its pick within that round. */
export function toRoundPick(overall: number, leagueSize: LeagueSize): RoundPick {
  return {
    round: Math.floor((overall - 1) / leagueSize) + 1,
    pick: ((overall - 1) % leagueSize) + 1,
  };
}

export function toOverall(round: number, pick: number, leagueSize: LeagueSize): number {
  return (round - 1) * leagueSize + pick;
}

export const POTENTIALS: Record<PositionGroup, readonly string[]> = {
  F: ["Franchise", "Elite", "Top 6", "Top 9", "Bottom 6", "Minor Top 6", "Minor Bottom 6", "Minor Depth"],
  D: ["Franchise", "Elite", "Top 4", "Top 6", "7th D", "Minor Top 4", "Minor Top 6", "Minor 7th D"],
  G: ["Franchise", "Elite", "Starter", "Fringe Starter", "Backup", "Minor Starter", "Minor Backup"],
};

export const CONFIDENCES: readonly PotentialConfidence[] = ["Low", "Med", "High", "Exact"];

export function potentialsFor(position: Position): readonly string[] {
  return POTENTIALS[positionGroup(position)];
}

/** The potential if it's still valid at the new position, otherwise null. */
export function keepPotential(potential: string | null, position: Position): string | null {
  return potential !== null && potentialsFor(position).includes(potential) ? potential : null;
}

/** A prospect can become a player once they have the details a player needs. */
export function canJoinTeam(prospect: Prospect): prospect is Prospect & { position: Position; overall: number } {
  return prospect.position !== null && prospect.overall !== null;
}
