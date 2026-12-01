import type { SQLiteDatabase } from "expo-sqlite";

import {
  benchSpot,
  placementAfterGroupChange,
  placementForNewPlayer,
  roleGroup,
  type Placement,
} from "@/lib/lineupMoves";

import { getRoster } from "./lineups";
import type { Player, Position, Roster } from "./types";

export type PlayerInput = { name: string; position: Position; overall: number };

export async function addPlayer(
  db: SQLiteDatabase,
  franchiseId: number,
  roster: Roster,
  input: PlayerInput,
): Promise<void> {
  const players = await getRoster(db, franchiseId, roster);
  const spot = placementForNewPlayer(players, input.position);
  await db.runAsync(
    `INSERT INTO players (franchise_id, roster, name, position, overall, role, line, slot)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    franchiseId,
    roster,
    input.name,
    input.position,
    input.overall,
    spot.role,
    spot.line,
    spot.slot,
  );
}

export async function updatePlayer(
  db: SQLiteDatabase,
  player: Player,
  input: PlayerInput,
): Promise<void> {
  const players = await getRoster(db, player.franchiseId, player.roster);
  const spot = placementAfterGroupChange(players, player, input.position) ?? {
    role: player.role,
    line: player.line,
    slot: player.slot,
  };
  await db.runAsync(
    `UPDATE players SET name = ?, position = ?, overall = ?, role = ?, line = ?, slot = ? WHERE id = ?`,
    input.name,
    input.position,
    input.overall,
    spot.role,
    spot.line,
    spot.slot,
    player.id,
  );
}

export async function releasePlayer(db: SQLiteDatabase, playerId: number): Promise<void> {
  await db.runAsync("DELETE FROM players WHERE id = ?", playerId);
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
