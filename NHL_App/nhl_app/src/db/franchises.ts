import type { SQLiteDatabase } from "expo-sqlite";

import type { Franchise, LeagueSize } from "./types";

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

export async function setLeagueSize(db: SQLiteDatabase, id: number, leagueSize: LeagueSize): Promise<void> {
  await db.runAsync("UPDATE franchises SET league_size = ? WHERE id = ?", leagueSize, id);
}
