import type { SQLiteDatabase } from "expo-sqlite";

import type { Player, Roster, SpecialTeamsUnit, UnitPlayerSpot, UnitWithPlayers } from "./types";

const PLAYER_COLUMNS = `
  p.id,
  p.franchise_id AS franchiseId,
  p.roster,
  p.name,
  p.position,
  p.secondary_position AS secondaryPosition,
  p.overall,
  (SELECT h.overall FROM overall_history h WHERE h.player_id = p.id AND h.this_season = 1 ORDER BY h.id DESC LIMIT 1) AS previousOverall,
  p.age,
  p.potential,
  p.confidence,
  p.role,
  p.line,
  p.slot
`;

export function getRoster(
  db: SQLiteDatabase,
  franchiseId: number,
  roster: Roster,
): Promise<Player[]> {
  return db.getAllAsync<Player>(
    `SELECT ${PLAYER_COLUMNS}
     FROM players p
     WHERE p.franchise_id = ? AND p.roster = ?
     ORDER BY p.line, p.overall DESC, p.name`,
    franchiseId,
    roster,
  );
}

export async function getSpecialTeams(
  db: SQLiteDatabase,
  franchiseId: number,
  roster: Roster,
): Promise<UnitWithPlayers[]> {
  const units = await db.getAllAsync<SpecialTeamsUnit>(
    `SELECT
       id,
       franchise_id AS franchiseId,
       roster,
       kind,
       strength,
       name,
       sort_order AS sortOrder
     FROM special_teams_units
     WHERE franchise_id = ? AND roster = ?
     ORDER BY CASE kind WHEN 'PP' THEN 0 ELSE 1 END, sort_order`,
    franchiseId,
    roster,
  );

  const unitPlayers = await db.getAllAsync<UnitPlayerSpot & { unitId: number }>(
    `SELECT up.unit_id AS unitId, up.sort_order AS spot, ${PLAYER_COLUMNS}
     FROM unit_players up
     JOIN special_teams_units u ON u.id = up.unit_id
     JOIN players p ON p.id = up.player_id
     WHERE u.franchise_id = ? AND u.roster = ?
     ORDER BY up.unit_id, up.sort_order`,
    franchiseId,
    roster,
  );

  const playersByUnit = new Map<number, UnitPlayerSpot[]>();
  for (const { unitId, ...player } of unitPlayers) {
    const list = playersByUnit.get(unitId) ?? [];
    list.push(player);
    playersByUnit.set(unitId, list);
  }
  return units.map((unit) => ({ ...unit, players: playersByUnit.get(unit.id) ?? [] }));
}
