import type { SQLiteDatabase } from "expo-sqlite";

import {
  benchSpot,
  placementAfterGroupChange,
  placementForNewPlayer,
  roleGroup,
  spotOf,
  type Placement,
} from "@/lib/lineupMoves";

import { getRoster } from "./lineups";
import type { Player, Position, PotentialConfidence, Roster } from "./types";

export type PlayerInput = {
  name: string;
  position: Position;
  secondaryPosition: Position | null;
  overall: number;
  age: number | null;
  potential: string | null;
  confidence: PotentialConfidence | null;
};

/** Adds a player to one of the franchise's teams and returns their id. */
export async function addPlayer(
  db: SQLiteDatabase,
  franchiseId: number,
  roster: Roster,
  input: PlayerInput,
): Promise<number> {
  const players = await getRoster(db, franchiseId, roster);
  const spot = placementForNewPlayer(players, input.position);
  const result = await db.runAsync(
    `INSERT INTO players
       (franchise_id, roster, name, position, secondary_position, overall, age, potential, confidence, role, line, slot)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    franchiseId,
    roster,
    input.name,
    input.position,
    input.secondaryPosition,
    input.overall,
    input.age,
    input.potential,
    input.confidence,
    spot.role,
    spot.line,
    spot.slot,
  );
  return result.lastInsertRowId;
}

export async function updatePlayer(
  db: SQLiteDatabase,
  player: Player,
  input: PlayerInput,
): Promise<void> {
  const players = await getRoster(db, player.franchiseId, player.roster);
  const spot = placementAfterGroupChange(players, player, input.position) ?? spotOf(player);
  await db.withTransactionAsync(async () => {
    if (input.overall !== player.overall) {
      await db.runAsync("INSERT INTO overall_history (player_id, overall) VALUES (?, ?)", player.id, player.overall);
    }
    await db.runAsync(
      `UPDATE players
       SET name = ?, position = ?, secondary_position = ?, overall = ?, age = ?, potential = ?, confidence = ?,
           role = ?, line = ?, slot = ?
       WHERE id = ?`,
      input.name,
      input.position,
      input.secondaryPosition,
      input.overall,
      input.age,
      input.potential,
      input.confidence,
      spot.role,
      spot.line,
      spot.slot,
      player.id,
    );
  });
}

export async function releasePlayer(db: SQLiteDatabase, playerId: number): Promise<void> {
  await db.runAsync("DELETE FROM players WHERE id = ?", playerId);
}

/**
 * Moves a player to the franchise's other team (call-up or send-down). Units belong to one
 * team, so the player leaves theirs; they land where a new player of their position would.
 */
export async function transferPlayer(db: SQLiteDatabase, player: Player, toRoster: Roster): Promise<void> {
  const targetPlayers = await getRoster(db, player.franchiseId, toRoster);
  const spot = placementForNewPlayer(targetPlayers, player.position);
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM unit_players WHERE player_id = ?", player.id);
    await db.runAsync(
      "UPDATE players SET roster = ?, role = ?, line = ?, slot = ? WHERE id = ?",
      toRoster,
      spot.role,
      spot.line,
      spot.slot,
      player.id,
    );
  });
}

/**
 * Writes a set of new spots in one transaction. Everyone moving is first taken out of the
 * lineup, so a swap never trips the one-player-per-slot or one-starter rules halfway through.
 */
export async function applyPlacements(db: SQLiteDatabase, placements: Placement[]): Promise<void> {
  if (placements.length === 0) {
    return;
  }
  await db.withTransactionAsync(async () => {
    for (const p of placements) {
      const parked = benchSpot(roleGroup(p.role));
      await db.runAsync(
        "UPDATE players SET role = ?, line = NULL, slot = NULL WHERE id = ?",
        parked.role,
        p.playerId,
      );
    }
    for (const p of placements) {
      await db.runAsync(
        "UPDATE players SET role = ?, line = ?, slot = ? WHERE id = ?",
        p.role,
        p.line,
        p.slot,
        p.playerId,
      );
    }
  });
}
