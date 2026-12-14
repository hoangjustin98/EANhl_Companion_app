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

/** A select column giving the most recent past overall this season of the row aliased `p`, as `previousOverall`. */
export function previousOverallColumn(ownerColumn: "player_id" | "prospect_id"): string {
  return `(SELECT h.overall FROM overall_history h WHERE h.${ownerColumn} = p.id AND h.this_season = 1 ORDER BY h.id DESC LIMIT 1) AS previousOverall`;
}

export async function deleteOverallEntry(db: SQLiteDatabase, entryId: number): Promise<void> {
  await db.runAsync("DELETE FROM overall_history WHERE id = ?", entryId);
}
