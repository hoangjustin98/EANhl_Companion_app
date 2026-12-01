import type { SQLiteDatabase } from "expo-sqlite";

import type { Franchise, Roster, RosterCounts } from "./types";

const FRANCHISE_COLUMNS = `
  id,
  name,
  city,
  league_size AS leagueSize,
  created_at AS createdAt
`;

export function listFranchises(db: SQLiteDatabase): Promise<Franchise[]> {
  return db.getAllAsync<Franchise>(
    `SELECT ${FRANCHISE_COLUMNS} FROM franchises ORDER BY created_at, id`,
  );
}

export function getFranchise(db: SQLiteDatabase, id: number): Promise<Franchise | null> {
  return db.getFirstAsync<Franchise>(`SELECT ${FRANCHISE_COLUMNS} FROM franchises WHERE id = ?`, id);
}

export async function getRosterCounts(
  db: SQLiteDatabase,
  franchiseId: number,
): Promise<RosterCounts> {
  const rows = await db.getAllAsync<{ roster: Roster; count: number }>(
    "SELECT roster, COUNT(*) AS count FROM players WHERE franchise_id = ? GROUP BY roster",
    franchiseId,
  );
  const counts: RosterCounts = { NHL: 0, AHL: 0 };
  for (const row of rows) {
    counts[row.roster] = row.count;
  }
  return counts;
}
