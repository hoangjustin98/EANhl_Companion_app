import type { SQLiteDatabase } from "expo-sqlite";

import { MAX_AGE } from "@/lib/age";

import { insertDefaultUnits } from "./specialTeams";
import type { Franchise, LeagueSize } from "./types";

const FRANCHISE_COLUMNS = `
  id,
  name,
  city,
  league_size AS leagueSize,
  notes,
  primary_color AS primaryColor,
  secondary_color AS secondaryColor,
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

export type FranchiseInput = {
  name: string;
  city: string | null;
  leagueSize: LeagueSize;
  primaryColor: string;
  secondaryColor: string | null;
};

/** Every team starts with the standard special-teams units so its PP/PK view is never empty. */
export async function createFranchise(db: SQLiteDatabase, input: FranchiseInput): Promise<number> {
  let franchiseId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      "INSERT INTO franchises (name, city, league_size, primary_color, secondary_color) VALUES (?, ?, ?, ?, ?)",
      input.name,
      input.city,
      input.leagueSize,
      input.primaryColor,
      input.secondaryColor,
    );
    franchiseId = result.lastInsertRowId;
    await insertDefaultUnits(db, franchiseId, "NHL");
    await insertDefaultUnits(db, franchiseId, "AHL");
  });
  return franchiseId;
}

export async function updateFranchise(db: SQLiteDatabase, id: number, input: FranchiseInput): Promise<void> {
  await db.runAsync(
    "UPDATE franchises SET name = ?, city = ?, league_size = ?, primary_color = ?, secondary_color = ? WHERE id = ?",
    input.name,
    input.city,
    input.leagueSize,
    input.primaryColor,
    input.secondaryColor,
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

/** Every player and prospect with an age gets a year older, up to MAX_AGE, and the scouting checklist starts over. */
export async function startNewSeason(db: SQLiteDatabase, franchiseId: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE players SET age = age + 1 WHERE franchise_id = ? AND age < ?", franchiseId, MAX_AGE);
    await db.runAsync(
      `UPDATE prospects SET age = age + 1
       WHERE age < ? AND draft_class_id IN (SELECT id FROM draft_classes WHERE franchise_id = ?)`,
      MAX_AGE,
      franchiseId,
    );
    await db.runAsync("UPDATE scouting_reminders SET done = 0 WHERE franchise_id = ?", franchiseId);
  });
}

export async function setLeagueSize(db: SQLiteDatabase, id: number, leagueSize: LeagueSize): Promise<void> {
  await db.runAsync("UPDATE franchises SET league_size = ? WHERE id = ?", leagueSize, id);
}
