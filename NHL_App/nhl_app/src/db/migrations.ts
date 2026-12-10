import type { SQLiteDatabase } from "expo-sqlite";

// Each entry upgrades the schema by one version. Never edit a shipped entry; append a new one.
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE teams (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT,
    league_size INTEGER NOT NULL DEFAULT 32 CHECK (league_size IN (32, 33)),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE players (
    id INTEGER PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    roster TEXT NOT NULL CHECK (roster IN ('NHL', 'AHL')),
    name TEXT NOT NULL,
    position TEXT NOT NULL CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'G')),
    overall INTEGER NOT NULL CHECK (overall BETWEEN 0 AND 99),
    role TEXT NOT NULL CHECK (role IN ('forward', 'extra_forward', 'defense', 'extra_defense', 'starter', 'backup')),
    line INTEGER CHECK (line >= 1),
    slot TEXT,
    CHECK ((role IN ('forward', 'defense')) = (line IS NOT NULL)),
    CHECK ((line IS NULL) = (slot IS NULL)),
    CHECK (
      slot IS NULL
      OR (role = 'forward' AND slot IN ('LW', 'C', 'RW'))
      OR (role = 'defense' AND slot IN ('LD', 'RD'))
    )
  );
  CREATE INDEX players_team_roster ON players(team_id, roster);
  CREATE UNIQUE INDEX players_lineup_slot ON players(team_id, roster, line, slot) WHERE line IS NOT NULL;
  CREATE UNIQUE INDEX players_one_starter ON players(team_id, roster) WHERE role = 'starter';

  CREATE TABLE special_teams_units (
    id INTEGER PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('PP', 'PK')),
    strength TEXT NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    CHECK (
      (kind = 'PP' AND strength IN ('5on4', '4on3'))
      OR (kind = 'PK' AND strength IN ('4on5', '3on5'))
    )
  );
  CREATE INDEX special_teams_units_team ON special_teams_units(team_id);

  CREATE TABLE unit_players (
    unit_id INTEGER NOT NULL REFERENCES special_teams_units(id) ON DELETE CASCADE,
    player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL,
    PRIMARY KEY (unit_id, player_id)
  );
  CREATE INDEX unit_players_player ON unit_players(player_id);

  CREATE TABLE draft_classes (
    id INTEGER PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );
  CREATE INDEX draft_classes_team ON draft_classes(team_id);

  CREATE TABLE draft_picks (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    overall_pick INTEGER NOT NULL CHECK (overall_pick >= 1),
    player_name TEXT NOT NULL,
    UNIQUE (draft_class_id, overall_pick)
  );
  `,
  `
  ALTER TABLE teams RENAME TO franchises;

  ALTER TABLE players RENAME COLUMN team_id TO franchise_id;
  ALTER TABLE special_teams_units RENAME COLUMN team_id TO franchise_id;
  ALTER TABLE draft_classes RENAME COLUMN team_id TO franchise_id;

  DROP INDEX players_team_roster;
  DROP INDEX special_teams_units_team;
  DROP INDEX draft_classes_team;

  CREATE INDEX players_franchise_roster ON players(franchise_id, roster);
  CREATE INDEX special_teams_units_franchise ON special_teams_units(franchise_id);
  CREATE INDEX draft_classes_franchise ON draft_classes(franchise_id);
  `,
  `
  ALTER TABLE special_teams_units
    ADD COLUMN roster TEXT NOT NULL DEFAULT 'NHL' CHECK (roster IN ('NHL', 'AHL'));

  UPDATE special_teams_units
  SET roster = (
    SELECT p.roster
    FROM unit_players up
    JOIN players p ON p.id = up.player_id
    WHERE up.unit_id = special_teams_units.id
    ORDER BY up.sort_order
    LIMIT 1
  )
  WHERE EXISTS (SELECT 1 FROM unit_players up WHERE up.unit_id = special_teams_units.id);

  DROP INDEX special_teams_units_franchise;
  CREATE INDEX special_teams_units_franchise_roster ON special_teams_units(franchise_id, roster);
  `,
  // Adds the extra_goalie role. SQLite can't change a CHECK, so the table is rebuilt.
  // Any backup after a team's first-entered one becomes an extra goalie.
  `
  CREATE TABLE players_new (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    roster TEXT NOT NULL CHECK (roster IN ('NHL', 'AHL')),
    name TEXT NOT NULL,
    position TEXT NOT NULL CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'G')),
    overall INTEGER NOT NULL CHECK (overall BETWEEN 0 AND 99),
    role TEXT NOT NULL CHECK (role IN ('forward', 'extra_forward', 'defense', 'extra_defense', 'starter', 'backup', 'extra_goalie')),
    line INTEGER CHECK (line >= 1),
    slot TEXT,
    CHECK ((role IN ('forward', 'defense')) = (line IS NOT NULL)),
    CHECK ((line IS NULL) = (slot IS NULL)),
    CHECK (
      slot IS NULL
      OR (role = 'forward' AND slot IN ('LW', 'C', 'RW'))
      OR (role = 'defense' AND slot IN ('LD', 'RD'))
    )
  );

  INSERT INTO players_new (id, franchise_id, roster, name, position, overall, role, line, slot)
  SELECT
    id, franchise_id, roster, name, position, overall,
    CASE
      WHEN role = 'backup' AND id NOT IN (
        SELECT MIN(id) FROM players WHERE role = 'backup' GROUP BY franchise_id, roster
      ) THEN 'extra_goalie'
      ELSE role
    END,
    line, slot
  FROM players;

  DROP TABLE players;
  ALTER TABLE players_new RENAME TO players;

  CREATE INDEX players_franchise_roster ON players(franchise_id, roster);
  CREATE UNIQUE INDEX players_lineup_slot ON players(franchise_id, roster, line, slot) WHERE line IS NOT NULL;
  CREATE UNIQUE INDEX players_one_starter ON players(franchise_id, roster) WHERE role = 'starter';
  CREATE UNIQUE INDEX players_one_backup ON players(franchise_id, roster) WHERE role = 'backup';
  `,
  // 4M power-play units are 4-on-4, not 4-on-3 (table rebuilt to change the CHECK),
  // and a unit's sort_order is now its spot number, held by at most one player.
  `
  CREATE TABLE special_teams_units_new (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    roster TEXT NOT NULL CHECK (roster IN ('NHL', 'AHL')),
    kind TEXT NOT NULL CHECK (kind IN ('PP', 'PK')),
    strength TEXT NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    CHECK (
      (kind = 'PP' AND strength IN ('5on4', '4on4'))
      OR (kind = 'PK' AND strength IN ('4on5', '3on5'))
    )
  );

  INSERT INTO special_teams_units_new (id, franchise_id, roster, kind, strength, name, sort_order)
  SELECT id, franchise_id, roster, kind, CASE strength WHEN '4on3' THEN '4on4' ELSE strength END, name, sort_order
  FROM special_teams_units;

  DROP TABLE special_teams_units;
  ALTER TABLE special_teams_units_new RENAME TO special_teams_units;

  CREATE INDEX special_teams_units_franchise_roster ON special_teams_units(franchise_id, roster);
  CREATE UNIQUE INDEX unit_players_spot ON unit_players(unit_id, sort_order);
  `,
  // Drafted players move from a name on each pick into their own prospects table (details
  // left blank to fill in later), and picks gain an optional note such as where they came from.
  `
  CREATE TABLE draft_picks_new (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    overall_pick INTEGER NOT NULL CHECK (overall_pick >= 1),
    note TEXT,
    UNIQUE (draft_class_id, overall_pick)
  );

  INSERT INTO draft_picks_new (id, draft_class_id, overall_pick)
  SELECT id, draft_class_id, overall_pick FROM draft_picks;

  CREATE TABLE prospects (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    draft_pick_id INTEGER UNIQUE REFERENCES draft_picks(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    position TEXT CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'G')),
    overall INTEGER CHECK (overall BETWEEN 0 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High'))
  );

  INSERT INTO prospects (draft_class_id, draft_pick_id, name)
  SELECT draft_class_id, id, player_name FROM draft_picks ORDER BY draft_class_id, overall_pick;

  DROP TABLE draft_picks;
  ALTER TABLE draft_picks_new RENAME TO draft_picks;

  CREATE INDEX prospects_class ON prospects(draft_class_id);
  `,
  // Scouts with a grade per area (the area list lives in src/lib/scouting.ts), and the
  // in-game scouting schedule. Dates are in-game month-day, not real dates.
  `
  CREATE TABLE scouts (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    area TEXT
  );
  CREATE INDEX scouts_franchise ON scouts(franchise_id);

  CREATE TABLE scout_grades (
    scout_id INTEGER NOT NULL REFERENCES scouts(id) ON DELETE CASCADE,
    area TEXT NOT NULL,
    grade TEXT NOT NULL CHECK (grade IN ('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-')),
    PRIMARY KEY (scout_id, area)
  );

  CREATE TABLE scouting_reminders (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    date TEXT NOT NULL CHECK (date GLOB '[0-1][0-9]-[0-3][0-9]'),
    label TEXT NOT NULL,
    is_final INTEGER NOT NULL DEFAULT 0 CHECK (is_final IN (0, 1)),
    done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1))
  );
  CREATE INDEX scouting_reminders_franchise ON scouting_reminders(franchise_id);
  CREATE UNIQUE INDEX scouting_reminders_one_final ON scouting_reminders(franchise_id) WHERE is_final = 1;
  `,
  // A reminder can cover a range of in-game dates, e.g. scouts set on Sep 13 scouting until Oct 1.
  `
  ALTER TABLE scouting_reminders ADD COLUMN end_date TEXT CHECK (end_date IS NULL OR end_date GLOB '[0-1][0-9]-[0-3][0-9]');
  `,
  // Every team now always has the standard units; this gives them to existing teams that have none.
  // The list is frozen here as of this version, rather than read from DEFAULT_UNITS.
  `
  INSERT INTO special_teams_units (franchise_id, roster, kind, strength, name, sort_order)
  SELECT f.id, r.roster, d.kind, d.strength, d.name, d.sort_order
  FROM franchises f
  CROSS JOIN (SELECT 'NHL' AS roster UNION ALL SELECT 'AHL') r
  CROSS JOIN (
    SELECT 'PP' AS kind, '5on4' AS strength, 'PP1' AS name, 0 AS sort_order
    UNION ALL SELECT 'PP', '5on4', 'PP2', 1
    UNION ALL SELECT 'PP', '4on4', '4M PP1', 2
    UNION ALL SELECT 'PP', '4on4', '4M PP2', 3
    UNION ALL SELECT 'PK', '4on5', 'PK1', 0
    UNION ALL SELECT 'PK', '4on5', 'PK2', 1
    UNION ALL SELECT 'PK', '4on5', 'PK3', 2
    UNION ALL SELECT 'PK', '3on5', '3M PK1', 3
    UNION ALL SELECT 'PK', '3on5', '3M PK2', 4
    UNION ALL SELECT 'PK', '3on5', '3M PK3', 5
  ) d
  WHERE NOT EXISTS (
    SELECT 1 FROM special_teams_units u WHERE u.franchise_id = f.id AND u.roster = r.roster
  );
  `,
  `
  ALTER TABLE franchises ADD COLUMN notes TEXT NOT NULL DEFAULT '';
  `,
  `
  ALTER TABLE franchises ADD COLUMN primary_color TEXT NOT NULL DEFAULT '#2563EB'
    CHECK (primary_color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]');
  ALTER TABLE franchises ADD COLUMN secondary_color TEXT
    CHECK (secondary_color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]');
  `,
  `
  CREATE TABLE overall_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    prospect_id INTEGER REFERENCES prospects(id) ON DELETE CASCADE,
    overall INTEGER NOT NULL CHECK (overall BETWEEN 0 AND 99),
    CHECK ((player_id IS NULL) <> (prospect_id IS NULL))
  );
  CREATE INDEX overall_history_player ON overall_history (player_id);
  CREATE INDEX overall_history_prospect ON overall_history (prospect_id);
  `,
  `
  ALTER TABLE players ADD COLUMN age INTEGER CHECK (age BETWEEN 15 AND 99);
  ALTER TABLE prospects ADD COLUMN age INTEGER CHECK (age BETWEEN 15 AND 99);
  `,
  // Players get a potential and confidence; prospects are rebuilt so confidence can be Exact.
  `
  ALTER TABLE players ADD COLUMN potential TEXT;
  ALTER TABLE players ADD COLUMN confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact'));

  CREATE TABLE prospects_new (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    draft_pick_id INTEGER UNIQUE REFERENCES draft_picks(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    position TEXT CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'G')),
    overall INTEGER CHECK (overall BETWEEN 0 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact')),
    age INTEGER CHECK (age BETWEEN 15 AND 99)
  );
  INSERT INTO prospects_new (id, draft_class_id, draft_pick_id, name, position, overall, potential, confidence, age)
  SELECT id, draft_class_id, draft_pick_id, name, position, overall, potential, confidence, age FROM prospects;
  DROP TABLE prospects;
  ALTER TABLE prospects_new RENAME TO prospects;
  CREATE INDEX prospects_class ON prospects(draft_class_id);
  `,
  `
  ALTER TABLE scouts ADD COLUMN overall_grade TEXT
    CHECK (overall_grade IN ('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-'));
  `,
  // Adds the R/LD position. SQLite can't change a CHECK, so players and prospects are rebuilt.
  `
  CREATE TABLE players_new (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    roster TEXT NOT NULL CHECK (roster IN ('NHL', 'AHL')),
    name TEXT NOT NULL,
    position TEXT NOT NULL CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'R/LD', 'G')),
    overall INTEGER NOT NULL CHECK (overall BETWEEN 0 AND 99),
    role TEXT NOT NULL CHECK (role IN ('forward', 'extra_forward', 'defense', 'extra_defense', 'starter', 'backup', 'extra_goalie')),
    line INTEGER CHECK (line >= 1),
    slot TEXT,
    age INTEGER CHECK (age BETWEEN 15 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact')),
    CHECK ((role IN ('forward', 'defense')) = (line IS NOT NULL)),
    CHECK ((line IS NULL) = (slot IS NULL)),
    CHECK (
      slot IS NULL
      OR (role = 'forward' AND slot IN ('LW', 'C', 'RW'))
      OR (role = 'defense' AND slot IN ('LD', 'RD'))
    )
  );
  INSERT INTO players_new (id, franchise_id, roster, name, position, overall, role, line, slot, age, potential, confidence)
  SELECT id, franchise_id, roster, name, position, overall, role, line, slot, age, potential, confidence FROM players;
  DROP TABLE players;
  ALTER TABLE players_new RENAME TO players;
  CREATE INDEX players_franchise_roster ON players(franchise_id, roster);
  CREATE UNIQUE INDEX players_lineup_slot ON players(franchise_id, roster, line, slot) WHERE line IS NOT NULL;
  CREATE UNIQUE INDEX players_one_starter ON players(franchise_id, roster) WHERE role = 'starter';
  CREATE UNIQUE INDEX players_one_backup ON players(franchise_id, roster) WHERE role = 'backup';

  CREATE TABLE prospects_new (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    draft_pick_id INTEGER UNIQUE REFERENCES draft_picks(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    position TEXT CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'L/RD', 'R/LD', 'G')),
    overall INTEGER CHECK (overall BETWEEN 0 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact')),
    age INTEGER CHECK (age BETWEEN 15 AND 99)
  );
  INSERT INTO prospects_new (id, draft_class_id, draft_pick_id, name, position, overall, potential, confidence, age)
  SELECT id, draft_class_id, draft_pick_id, name, position, overall, potential, confidence, age FROM prospects;
  DROP TABLE prospects;
  ALTER TABLE prospects_new RENAME TO prospects;
  CREATE INDEX prospects_class ON prospects(draft_class_id);
  `,
  // Marks history from earlier seasons so overall changes only compare within the current season.
  `
  ALTER TABLE overall_history ADD COLUMN this_season INTEGER NOT NULL DEFAULT 1 CHECK (this_season IN (0, 1));
  `,
  // Replaces L/RD and R/LD with a main position plus an optional secondary one: L/RD becomes LD with
  // secondary RD, and R/LD becomes RD with secondary LD. Players and prospects are rebuilt to change the CHECKs.
  `
  CREATE TABLE players_new (
    id INTEGER PRIMARY KEY,
    franchise_id INTEGER NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
    roster TEXT NOT NULL CHECK (roster IN ('NHL', 'AHL')),
    name TEXT NOT NULL,
    position TEXT NOT NULL CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'G')),
    secondary_position TEXT CHECK (secondary_position IN ('LW', 'C', 'RW', 'LD', 'RD') AND secondary_position <> position),
    overall INTEGER NOT NULL CHECK (overall BETWEEN 0 AND 99),
    role TEXT NOT NULL CHECK (role IN ('forward', 'extra_forward', 'defense', 'extra_defense', 'starter', 'backup', 'extra_goalie')),
    line INTEGER CHECK (line >= 1),
    slot TEXT,
    age INTEGER CHECK (age BETWEEN 15 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact')),
    CHECK ((role IN ('forward', 'defense')) = (line IS NOT NULL)),
    CHECK ((line IS NULL) = (slot IS NULL)),
    CHECK (
      slot IS NULL
      OR (role = 'forward' AND slot IN ('LW', 'C', 'RW'))
      OR (role = 'defense' AND slot IN ('LD', 'RD'))
    )
  );
  INSERT INTO players_new (id, franchise_id, roster, name, position, secondary_position, overall, role, line, slot, age, potential, confidence)
  SELECT
    id, franchise_id, roster, name,
    CASE position WHEN 'L/RD' THEN 'LD' WHEN 'R/LD' THEN 'RD' ELSE position END,
    CASE position WHEN 'L/RD' THEN 'RD' WHEN 'R/LD' THEN 'LD' END,
    overall, role, line, slot, age, potential, confidence
  FROM players;
  DROP TABLE players;
  ALTER TABLE players_new RENAME TO players;
  CREATE INDEX players_franchise_roster ON players(franchise_id, roster);
  CREATE UNIQUE INDEX players_lineup_slot ON players(franchise_id, roster, line, slot) WHERE line IS NOT NULL;
  CREATE UNIQUE INDEX players_one_starter ON players(franchise_id, roster) WHERE role = 'starter';
  CREATE UNIQUE INDEX players_one_backup ON players(franchise_id, roster) WHERE role = 'backup';

  CREATE TABLE prospects_new (
    id INTEGER PRIMARY KEY,
    draft_class_id INTEGER NOT NULL REFERENCES draft_classes(id) ON DELETE CASCADE,
    draft_pick_id INTEGER UNIQUE REFERENCES draft_picks(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    position TEXT CHECK (position IN ('LW', 'C', 'RW', 'LD', 'RD', 'G')),
    secondary_position TEXT CHECK (secondary_position IN ('LW', 'C', 'RW', 'LD', 'RD') AND secondary_position <> position),
    overall INTEGER CHECK (overall BETWEEN 0 AND 99),
    potential TEXT,
    confidence TEXT CHECK (confidence IN ('Low', 'Med', 'High', 'Exact')),
    age INTEGER CHECK (age BETWEEN 15 AND 99)
  );
  INSERT INTO prospects_new (id, draft_class_id, draft_pick_id, name, position, secondary_position, overall, potential, confidence, age)
  SELECT
    id, draft_class_id, draft_pick_id, name,
    CASE position WHEN 'L/RD' THEN 'LD' WHEN 'R/LD' THEN 'RD' ELSE position END,
    CASE position WHEN 'L/RD' THEN 'RD' WHEN 'R/LD' THEN 'LD' END,
    overall, potential, confidence, age
  FROM prospects;
  DROP TABLE prospects;
  ALTER TABLE prospects_new RENAME TO prospects;
  CREATE INDEX prospects_class ON prospects(draft_class_id);
  `,
];

export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  // Foreign keys stay off while migrating so a table rebuild doesn't cascade-delete rows
  // that reference it. foreign_keys can only change outside a transaction.
  await db.execAsync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = OFF;");
  try {
    const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
    const current = row?.user_version ?? 0;

    for (let version = current; version < MIGRATIONS.length; version++) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(MIGRATIONS[version]);
        const broken = await db.getAllAsync("PRAGMA foreign_key_check");
        if (broken.length > 0) {
          throw new Error(`Migration ${version + 1} left ${broken.length} broken references`);
        }
        await db.execAsync(`PRAGMA user_version = ${version + 1}`);
      });
    }
  } finally {
    await db.execAsync("PRAGMA foreign_keys = ON;");
  }
}
