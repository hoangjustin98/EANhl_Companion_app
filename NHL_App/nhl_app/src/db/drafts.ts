import type { SQLiteDatabase } from "expo-sqlite";

import type { DraftClass, DraftClassWithItems, DraftPick, Prospect } from "./types";

export type PickInput = { overallPick: number; note: string | null };

export async function getDraftClasses(db: SQLiteDatabase, franchiseId: number): Promise<DraftClassWithItems[]> {
  const classes = await db.getAllAsync<DraftClass>(
    `SELECT id, franchise_id AS franchiseId, label, sort_order AS sortOrder
     FROM draft_classes
     WHERE franchise_id = ?
     ORDER BY sort_order, id`,
    franchiseId,
  );
  const picks = await db.getAllAsync<DraftPick>(
    `SELECT dp.id, dp.draft_class_id AS draftClassId, dp.overall_pick AS overallPick, dp.note
     FROM draft_picks dp
     JOIN draft_classes dc ON dc.id = dp.draft_class_id
     WHERE dc.franchise_id = ?
     ORDER BY dp.overall_pick`,
    franchiseId,
  );
  const prospects = await db.getAllAsync<Prospect>(
    `SELECT
       p.id,
       p.draft_class_id AS draftClassId,
       p.draft_pick_id AS draftPickId,
       p.name,
       p.position,
       p.overall,
       p.potential,
       p.confidence
     FROM prospects p
     JOIN draft_classes dc ON dc.id = p.draft_class_id
     LEFT JOIN draft_picks dp ON dp.id = p.draft_pick_id
     WHERE dc.franchise_id = ?
     ORDER BY dp.overall_pick IS NULL, dp.overall_pick, p.name`,
    franchiseId,
  );

  return classes.map((draftClass) => ({
    ...draftClass,
    picks: picks.filter((pick) => pick.draftClassId === draftClass.id),
    prospects: prospects.filter((prospect) => prospect.draftClassId === draftClass.id),
  }));
}

/** Adds a class after the franchise's last one and returns its id. */
export async function addDraftClass(db: SQLiteDatabase, franchiseId: number, label: string): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO draft_classes (franchise_id, label, sort_order)
     SELECT ?, ?, COALESCE(MAX(sort_order) + 1, 0) FROM draft_classes WHERE franchise_id = ?`,
    franchiseId,
    label,
    franchiseId,
  );
  return result.lastInsertRowId;
}

export async function renameDraftClass(db: SQLiteDatabase, classId: number, label: string): Promise<void> {
  await db.runAsync("UPDATE draft_classes SET label = ? WHERE id = ?", label, classId);
}

export async function deleteDraftClass(db: SQLiteDatabase, classId: number): Promise<void> {
  await db.runAsync("DELETE FROM draft_classes WHERE id = ?", classId);
}

export async function addPick(db: SQLiteDatabase, classId: number, input: PickInput): Promise<void> {
  await db.runAsync(
    "INSERT INTO draft_picks (draft_class_id, overall_pick, note) VALUES (?, ?, ?)",
    classId,
    input.overallPick,
    input.note,
  );
}

export async function updatePick(db: SQLiteDatabase, pickId: number, input: PickInput): Promise<void> {
  await db.runAsync(
    "UPDATE draft_picks SET overall_pick = ?, note = ? WHERE id = ?",
    input.overallPick,
    input.note,
    pickId,
  );
}

export async function deletePick(db: SQLiteDatabase, pickId: number): Promise<void> {
  await db.runAsync("DELETE FROM draft_picks WHERE id = ?", pickId);
}
