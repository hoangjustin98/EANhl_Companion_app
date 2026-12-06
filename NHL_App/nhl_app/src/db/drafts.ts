import type { SQLiteDatabase } from "expo-sqlite";

import { canJoinTeam } from "@/lib/draft";
import { placementForNewPlayer } from "@/lib/lineupMoves";

import { getRoster } from "./lineups";
import type {
  DraftClass,
  DraftClassWithItems,
  DraftPick,
  Position,
  PotentialConfidence,
  Prospect,
  Roster,
} from "./types";

export type PickInput = { overallPick: number; note: string | null };
export type ProspectInput = {
  name: string;
  position: Position;
  overall: number;
  age: number | null;
  potential: string;
  confidence: PotentialConfidence | null;
  draftPickId: number | null;
};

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
       (SELECT h.overall FROM overall_history h WHERE h.prospect_id = p.id ORDER BY h.id DESC LIMIT 1) AS previousOverall,
       p.age,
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

export async function addProspect(db: SQLiteDatabase, classId: number, input: ProspectInput): Promise<void> {
  await db.runAsync(
    `INSERT INTO prospects (draft_class_id, draft_pick_id, name, position, overall, age, potential, confidence)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    classId,
    input.draftPickId,
    input.name,
    input.position,
    input.overall,
    input.age,
    input.potential,
    input.confidence,
  );
}

export async function updateProspect(db: SQLiteDatabase, prospectId: number, input: ProspectInput): Promise<void> {
  await db.withTransactionAsync(async () => {
    const current = await db.getFirstAsync<{ overall: number | null }>(
      "SELECT overall FROM prospects WHERE id = ?",
      prospectId,
    );
    if (current?.overall != null && current.overall !== input.overall) {
      await db.runAsync("INSERT INTO overall_history (prospect_id, overall) VALUES (?, ?)", prospectId, current.overall);
    }
    await db.runAsync(
      `UPDATE prospects
       SET draft_pick_id = ?, name = ?, position = ?, overall = ?, age = ?, potential = ?, confidence = ?
       WHERE id = ?`,
      input.draftPickId,
      input.name,
      input.position,
      input.overall,
      input.age,
      input.potential,
      input.confidence,
      prospectId,
    );
  });
}

export async function deleteProspect(db: SQLiteDatabase, prospectId: number): Promise<void> {
  await db.runAsync("DELETE FROM prospects WHERE id = ?", prospectId);
}

/**
 * Turns a prospect into a player on the NHL or AHL team, placed where a new player of their
 * position goes, and removes them from the draft class. Their pick stays in the class.
 */
export async function signProspect(
  db: SQLiteDatabase,
  franchiseId: number,
  prospect: Prospect,
  roster: Roster,
): Promise<void> {
  if (!canJoinTeam(prospect)) {
    throw new Error(`${prospect.name} needs a position and overall first.`);
  }
  const players = await getRoster(db, franchiseId, roster);
  const spot = placementForNewPlayer(players, prospect.position);
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO players (franchise_id, roster, name, position, overall, age, potential, confidence, role, line, slot)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      franchiseId,
      roster,
      prospect.name,
      prospect.position,
      prospect.overall,
      prospect.age,
      prospect.potential,
      prospect.confidence,
      spot.role,
      spot.line,
      spot.slot,
    );
    // Hand the history to the player first; deleting the prospect would cascade it away.
    await db.runAsync(
      "UPDATE overall_history SET player_id = ?, prospect_id = NULL WHERE prospect_id = ?",
      result.lastInsertRowId,
      prospect.id,
    );
    await db.runAsync("DELETE FROM prospects WHERE id = ?", prospect.id);
  });
}
