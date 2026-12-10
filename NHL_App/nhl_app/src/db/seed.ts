import type { SQLiteDatabase } from "expo-sqlite";

import sample from "./seed/reginaAliens.json";
import { insertDefaultUnits } from "./specialTeams";
import type { LineupSlot, PlayerRole, Position, Roster, UnitKind, UnitStrength } from "./types";

// The notes export calls 4M power plays "4on3"; the app stores them as 4on4.
type SampleUnit = { name: string; type: UnitStrength | "4on3"; playerIds: string[] };

type SampleFranchiseFile = {
  team: { name: string; city: string };
  rosters: {
    league: Roster;
    players: {
      id: string;
      name: string;
      position: Position;
      secondaryPosition?: Position;
      overall: number;
      role: PlayerRole;
      line: number | null;
      slot: LineupSlot | null;
    }[];
  }[];
  specialTeams: { powerPlay: SampleUnit[]; penaltyKill: SampleUnit[] };
  draftPicks: { label: string; picks: { pick: number; player: string }[] }[];
  scouting: {
    regions: { region: string; leagues: { league: string; scouts: number }[] }[];
    schedule: { date: string; label: string; isFinal?: boolean }[];
  };
};

export async function seedSampleFranchise(db: SQLiteDatabase): Promise<void> {
  const data = sample as SampleFranchiseFile;

  await db.withTransactionAsync(async () => {
    const franchise = await db.runAsync(
      "INSERT INTO franchises (name, city, league_size) VALUES (?, ?, 32)",
      data.team.name,
      data.team.city,
    );
    const franchiseId = franchise.lastInsertRowId;

    // The sample file links unit players by its own string ids.
    const players = new Map<string, { id: number; roster: Roster }>();
    for (const roster of data.rosters) {
      // The notes list every non-starting goalie as a backup; only the first one is dressed.
      let hasBackup = false;
      for (const p of roster.players) {
        let role = p.role;
        if (role === "backup") {
          role = hasBackup ? "extra_goalie" : "backup";
          hasBackup = true;
        }
        const result = await db.runAsync(
          `INSERT INTO players (franchise_id, roster, name, position, secondary_position, overall, role, line, slot)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          franchiseId,
          roster.league,
          p.name,
          p.position,
          p.secondaryPosition ?? null,
          p.overall,
          role,
          p.line,
          p.slot,
        );
        players.set(p.id, { id: result.lastInsertRowId, roster: roster.league });
      }
    }

    const unitGroups: [UnitKind, SampleUnit[]][] = [
      ["PP", data.specialTeams.powerPlay],
      ["PK", data.specialTeams.penaltyKill],
    ];
    for (const [kind, units] of unitGroups) {
      for (const [unitIndex, unit] of units.entries()) {
        const unitPlayers = unit.playerIds.map((sampleId) => {
          const player = players.get(sampleId);
          if (player === undefined) {
            throw new Error(`Sample unit ${unit.name} references unknown player ${sampleId}`);
          }
          return player;
        });
        const result = await db.runAsync(
          "INSERT INTO special_teams_units (franchise_id, roster, kind, strength, name, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
          franchiseId,
          unitPlayers[0]?.roster ?? "NHL",
          kind,
          unit.type === "4on3" ? "4on4" : unit.type,
          unit.name,
          unitIndex,
        );
        for (const [playerIndex, { id: playerId }] of unitPlayers.entries()) {
          await db.runAsync(
            "INSERT INTO unit_players (unit_id, player_id, sort_order) VALUES (?, ?, ?)",
            result.lastInsertRowId,
            playerId,
            playerIndex,
          );
        }
      }
    }

    // The notes only have NHL units, so any team without units gets the standard set.
    for (const roster of ["NHL", "AHL"] as const) {
      if (!unitGroups.some(([, units]) => units.some((u) => players.get(u.playerIds[0] ?? "")?.roster === roster))) {
        await insertDefaultUnits(db, franchiseId, roster);
      }
    }

    for (const [classIndex, draftClass] of data.draftPicks.entries()) {
      const result = await db.runAsync(
        "INSERT INTO draft_classes (franchise_id, label, sort_order) VALUES (?, ?, ?)",
        franchiseId,
        draftClass.label,
        classIndex,
      );
      // The notes only record each pick's player name, so their other prospect details stay blank.
      for (const pick of draftClass.picks) {
        const pickResult = await db.runAsync(
          "INSERT INTO draft_picks (draft_class_id, overall_pick) VALUES (?, ?)",
          result.lastInsertRowId,
          pick.pick,
        );
        await db.runAsync(
          "INSERT INTO prospects (draft_class_id, draft_pick_id, name) VALUES (?, ?, ?)",
          result.lastInsertRowId,
          pickResult.lastInsertRowId,
          pick.player,
        );
      }
    }

    // The notes only count scouts per league, so each becomes an ungraded placeholder.
    for (const region of data.scouting.regions) {
      for (const { league, scouts } of region.leagues) {
        for (let n = 1; n <= scouts; n++) {
          await db.runAsync(
            "INSERT INTO scouts (franchise_id, name, area) VALUES (?, ?, ?)",
            franchiseId,
            `${league} Scout ${n}`,
            league,
          );
        }
      }
    }
    // The notes list start dates only; each reminder runs until the next one, and the final one has no end.
    for (const [index, reminder] of data.scouting.schedule.entries()) {
      const endDate = reminder.isFinal ? null : (data.scouting.schedule[index + 1]?.date ?? null);
      await db.runAsync(
        "INSERT INTO scouting_reminders (franchise_id, date, end_date, label, is_final) VALUES (?, ?, ?, ?, ?)",
        franchiseId,
        reminder.date,
        endDate,
        reminder.label,
        reminder.isFinal ? 1 : 0,
      );
    }
  });
}
