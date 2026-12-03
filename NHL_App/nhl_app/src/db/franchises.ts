import type { SQLiteDatabase } from "expo-sqlite";

import { insertDefaultUnits } from "./specialTeams";
import type { Franchise, LeagueSize } from "./types";

const FRANCHISE_COLUMNS = `
  id,
  name,
  city,
  league_size AS leagueSize,
  notes,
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

export type FranchiseInput = { name: string; city: string | null; leagueSize: LeagueSize };

/** Every team starts with the standard special-teams units so its PP/PK view is never empty. */
export async function createFranchise(db: SQLiteDatabase, input: FranchiseInput): Promise<number> {
  let franchiseId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      "INSERT INTO franchises (name, city, league_size) VALUES (?, ?, ?)",
      input.name,
      input.city,
      input.leagueSize,
    );
    franchiseId = result.lastInsertRowId;
    await insertDefaultUnits(db, franchiseId, "NHL");
    await insertDefaultUnits(db, franchiseId, "AHL");
  });
  return franchiseId;
}

export async function updateFranchise(db: SQLiteDatabase, id: number, input: FranchiseInput): Promise<void> {
  await db.runAsync(
    "UPDATE franchises SET name = ?, city = ?, league_size = ? WHERE id = ?",
    input.name,
    input.city,
    input.leagueSize,
    id,
  );
}

/** Foreign keys cascade, so this also removes the franchise's players, units, drafts and scouting. */
export async function deleteFranchise(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("DELETE FROM franchises WHERE id = ?", id);
}

export async function setFranchiseNotes(db: SQLiteDatabase, id: number, notes: string): Promise<void> {
  await db.runAsync("UPDATE franchises SET notes = ? WHERE id = ?", notes, id);
}

export async function setLeagueSize(db: SQLiteDatabase, id: number, leagueSize: LeagueSize): Promise<void> {
  await db.runAsync("UPDATE franchises SET league_size = ? WHERE id = ?", leagueSize, id);
}
