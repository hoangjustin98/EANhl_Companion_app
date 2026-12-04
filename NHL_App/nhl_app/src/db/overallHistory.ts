import type { SQLiteDatabase } from "expo-sqlite";

import type { OverallEntry, OverallOwner } from "./types";

/** A player's or prospect's past overalls, newest first. */
export function getOverallHistory(db: SQLiteDatabase, owner: OverallOwner): Promise<OverallEntry[]> {
  const [column, id] = "playerId" in owner ? ["player_id", owner.playerId] : ["prospect_id", owner.prospectId];
  return db.getAllAsync<OverallEntry>(
    `SELECT id, overall FROM overall_history WHERE ${column} = ? ORDER BY id DESC`,
    id,
  );
}

export async function deleteOverallEntry(db: SQLiteDatabase, entryId: number): Promise<void> {
  await db.runAsync("DELETE FROM overall_history WHERE id = ?", entryId);
}
