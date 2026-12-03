import type { SQLiteDatabase } from "expo-sqlite";

import { DEFAULT_UNITS, planSpotChange } from "@/lib/specialTeams";

import type { Roster, UnitWithPlayers } from "./types";

/**
 * Puts a player in a unit spot in one transaction. Players already in the unit are first
 * parked on temporary negative spots so a swap never trips the one-player-per-spot rule.
 */
export async function setUnitSpot(
  db: SQLiteDatabase,
  unit: UnitWithPlayers,
  spot: number,
  playerId: number,
): Promise<void> {
  const { writes, removePlayerIds } = planSpotChange(unit, spot, playerId);
  if (writes.length === 0 && removePlayerIds.length === 0) {
    return;
  }
  await db.withTransactionAsync(async () => {
    for (const id of removePlayerIds) {
      await db.runAsync("DELETE FROM unit_players WHERE unit_id = ? AND player_id = ?", unit.id, id);
    }
    const moving = writes.filter((w) => w.alreadyInUnit);
    for (const [i, w] of moving.entries()) {
      await db.runAsync(
        "UPDATE unit_players SET sort_order = ? WHERE unit_id = ? AND player_id = ?",
        -(i + 1),
        unit.id,
        w.playerId,
      );
    }
    for (const w of writes) {
      if (w.alreadyInUnit) {
        await db.runAsync(
          "UPDATE unit_players SET sort_order = ? WHERE unit_id = ? AND player_id = ?",
          w.spot,
          unit.id,
          w.playerId,
        );
      } else {
        await db.runAsync(
          "INSERT INTO unit_players (unit_id, player_id, sort_order) VALUES (?, ?, ?)",
          unit.id,
          w.playerId,
          w.spot,
        );
      }
    }
  });
}

export async function clearUnitSpot(db: SQLiteDatabase, unitId: number, spot: number): Promise<void> {
  await db.runAsync("DELETE FROM unit_players WHERE unit_id = ? AND sort_order = ?", unitId, spot);
}

/** Adds the 10 standard units to one team. Call inside the caller's transaction. */
export async function insertDefaultUnits(db: SQLiteDatabase, franchiseId: number, roster: Roster): Promise<void> {
  const orderInKind = { PP: 0, PK: 0 };
  for (const unit of DEFAULT_UNITS) {
    await db.runAsync(
      "INSERT INTO special_teams_units (franchise_id, roster, kind, strength, name, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      franchiseId,
      roster,
      unit.kind,
      unit.strength,
      unit.name,
      orderInKind[unit.kind]++,
    );
  }
}
