import type { SQLiteDatabase } from "expo-sqlite";

import sample from "./seed/reginaAliens.json";
import type { LineupSlot, PlayerRole, Position, Roster, UnitKind, UnitStrength } from "./types";

type SampleUnit = { name: string; type: UnitStrength; playerIds: string[] };

type SampleTeamFile = {
  team: { name: string; city: string };
  rosters: {
    league: Roster;
    players: {
      id: string;
      name: string;
      position: Position;
      overall: number;
      role: PlayerRole;
      line: number | null;
      slot: LineupSlot | null;
    }[];
  }[];
  specialTeams: { powerPlay: SampleUnit[]; penaltyKill: SampleUnit[] };
  draftPicks: { label: string; picks: { pick: number; player: string }[] }[];
};

export async function seedSampleTeam(db: SQLiteDatabase): Promise<void> {
  const data = sample as SampleTeamFile;

  await db.withTransactionAsync(async () => {
    const team = await db.runAsync(
      "INSERT INTO teams (name, city, league_size) VALUES (?, ?, 32)",
      data.team.name,
      data.team.city,
    );
    const teamId = team.lastInsertRowId;

    // The sample file links unit players by its own string ids.
    const playerIds = new Map<string, number>();
    for (const roster of data.rosters) {
      for (const p of roster.players) {
        const result = await db.runAsync(
          `INSERT INTO players (team_id, roster, name, position, overall, role, line, slot)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          teamId,
          roster.league,
          p.name,
          p.position,
          p.overall,
          p.role,
          p.line,
          p.slot,
        );
        playerIds.set(p.id, result.lastInsertRowId);
      }
    }

    const unitGroups: [UnitKind, SampleUnit[]][] = [
      ["PP", data.specialTeams.powerPlay],
      ["PK", data.specialTeams.penaltyKill],
    ];
    for (const [kind, units] of unitGroups) {
      for (const [unitIndex, unit] of units.entries()) {
        const result = await db.runAsync(
          "INSERT INTO special_teams_units (team_id, kind, strength, name, sort_order) VALUES (?, ?, ?, ?, ?)",
          teamId,
          kind,
          unit.type,
          unit.name,
          unitIndex,
        );
        for (const [playerIndex, sampleId] of unit.playerIds.entries()) {
          const playerId = playerIds.get(sampleId);
          if (playerId === undefined) {
            throw new Error(`Sample unit ${unit.name} references unknown player ${sampleId}`);
          }
          await db.runAsync(
            "INSERT INTO unit_players (unit_id, player_id, sort_order) VALUES (?, ?, ?)",
            result.lastInsertRowId,
            playerId,
            playerIndex,
          );
        }
      }
    }

    for (const [classIndex, draftClass] of data.draftPicks.entries()) {
      const result = await db.runAsync(
        "INSERT INTO draft_classes (team_id, label, sort_order) VALUES (?, ?, ?)",
        teamId,
        draftClass.label,
        classIndex,
      );
      for (const pick of draftClass.picks) {
        await db.runAsync(
          "INSERT INTO draft_picks (draft_class_id, overall_pick, player_name) VALUES (?, ?, ?)",
          result.lastInsertRowId,
          pick.pick,
          pick.player,
        );
      }
    }
  });
}
