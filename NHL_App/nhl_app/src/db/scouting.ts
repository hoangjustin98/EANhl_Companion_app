import type { SQLiteDatabase } from "expo-sqlite";

import { DEFAULT_REMINDERS, MAX_SCOUTS, seasonSort } from "@/lib/scouting";

import type { Scout, ScoutGrade, Scouting, ScoutingReminder } from "./types";

export type ScoutInput = {
  name: string;
  area: string | null;
  overallGrade: ScoutGrade | null;
  grades: Partial<Record<string, ScoutGrade>>;
};
export type ReminderInput = { date: string; endDate: string | null; label: string; isFinal: boolean };

type ReminderRow = Omit<ScoutingReminder, "isFinal" | "done"> & { isFinal: number; done: number };

export async function getScouting(db: SQLiteDatabase, franchiseId: number): Promise<Scouting> {
  const scouts = await db.getAllAsync<Omit<Scout, "grades">>(
    `SELECT id, franchise_id AS franchiseId, name, area, overall_grade AS overallGrade
     FROM scouts WHERE franchise_id = ? ORDER BY name, id`,
    franchiseId,
  );
  const grades = await db.getAllAsync<{ scoutId: number; area: string; grade: ScoutGrade }>(
    `SELECT g.scout_id AS scoutId, g.area, g.grade
     FROM scout_grades g
     JOIN scouts s ON s.id = g.scout_id
     WHERE s.franchise_id = ?`,
    franchiseId,
  );
  const reminders = await db.getAllAsync<ReminderRow>(
    `SELECT id, franchise_id AS franchiseId, date, end_date AS endDate, label, is_final AS isFinal, done
     FROM scouting_reminders
     WHERE franchise_id = ?`,
    franchiseId,
  );

  return {
    scouts: scouts.map((scout) => ({
      ...scout,
      grades: Object.fromEntries(grades.filter((g) => g.scoutId === scout.id).map((g) => [g.area, g.grade])),
    })),
    // SQLite stores the flags as 0 or 1.
    reminders: seasonSort(reminders.map((r) => ({ ...r, isFinal: r.isFinal === 1, done: r.done === 1 }))),
  };
}

async function writeGrades(db: SQLiteDatabase, scoutId: number, grades: ScoutInput["grades"]): Promise<void> {
  await db.runAsync("DELETE FROM scout_grades WHERE scout_id = ?", scoutId);
  for (const [area, grade] of Object.entries(grades)) {
    if (grade) {
      await db.runAsync("INSERT INTO scout_grades (scout_id, area, grade) VALUES (?, ?, ?)", scoutId, area, grade);
    }
  }
}

export async function addScout(db: SQLiteDatabase, franchiseId: number, input: ScoutInput): Promise<void> {
  await db.withTransactionAsync(async () => {
    const row = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM scouts WHERE franchise_id = ?",
      franchiseId,
    );
    if ((row?.count ?? 0) >= MAX_SCOUTS) {
      throw new Error(`You already have ${MAX_SCOUTS} scouts.`);
    }
    const result = await db.runAsync(
      "INSERT INTO scouts (franchise_id, name, area, overall_grade) VALUES (?, ?, ?, ?)",
      franchiseId,
      input.name,
      input.area,
      input.overallGrade,
    );
    await writeGrades(db, result.lastInsertRowId, input.grades);
  });
}

export async function updateScout(db: SQLiteDatabase, scoutId: number, input: ScoutInput): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE scouts SET name = ?, area = ?, overall_grade = ? WHERE id = ?",
      input.name,
      input.area,
      input.overallGrade,
      scoutId,
    );
    await writeGrades(db, scoutId, input.grades);
  });
}

export async function moveScout(db: SQLiteDatabase, scoutId: number, area: string | null): Promise<void> {
  await db.runAsync("UPDATE scouts SET area = ? WHERE id = ?", area, scoutId);
}

export async function releaseScout(db: SQLiteDatabase, scoutId: number): Promise<void> {
  await db.runAsync("DELETE FROM scouts WHERE id = ?", scoutId);
}

export async function setUpScouting(db: SQLiteDatabase, franchiseId: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const reminder of DEFAULT_REMINDERS) {
      await insertReminder(db, franchiseId, reminder);
    }
  });
}

function insertReminder(db: SQLiteDatabase, franchiseId: number, input: ReminderInput) {
  return db.runAsync(
    "INSERT INTO scouting_reminders (franchise_id, date, end_date, label, is_final) VALUES (?, ?, ?, ?, ?)",
    franchiseId,
    input.date,
    input.endDate,
    input.label,
    input.isFinal ? 1 : 0,
  );
}

/** Only one reminder can be the final deadline, so making one final clears the flag on the rest first. */
async function clearFinal(db: SQLiteDatabase, franchiseId: number, isFinal: boolean): Promise<void> {
  if (isFinal) {
    await db.runAsync("UPDATE scouting_reminders SET is_final = 0 WHERE franchise_id = ?", franchiseId);
  }
}

export async function addReminder(db: SQLiteDatabase, franchiseId: number, input: ReminderInput): Promise<void> {
  await db.withTransactionAsync(async () => {
    await clearFinal(db, franchiseId, input.isFinal);
    await insertReminder(db, franchiseId, input);
  });
}

export async function updateReminder(
  db: SQLiteDatabase,
  reminder: ScoutingReminder,
  input: ReminderInput,
): Promise<void> {
  await db.withTransactionAsync(async () => {
    await clearFinal(db, reminder.franchiseId, input.isFinal);
    await db.runAsync(
      "UPDATE scouting_reminders SET date = ?, end_date = ?, label = ?, is_final = ? WHERE id = ?",
      input.date,
      input.endDate,
      input.label,
      input.isFinal ? 1 : 0,
      reminder.id,
    );
  });
}

export async function deleteReminder(db: SQLiteDatabase, reminderId: number): Promise<void> {
  await db.runAsync("DELETE FROM scouting_reminders WHERE id = ?", reminderId);
}

export async function setReminderDone(db: SQLiteDatabase, reminderId: number, done: boolean): Promise<void> {
  await db.runAsync("UPDATE scouting_reminders SET done = ? WHERE id = ?", done ? 1 : 0, reminderId);
}
