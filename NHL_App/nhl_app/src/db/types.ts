export type Roster = "NHL" | "AHL";
export type LeagueSize = 32 | 33;
export type Position = "LW" | "C" | "RW" | "LD" | "RD" | "G";
export type PlayerRole =
  | "forward"
  | "extra_forward"
  | "defense"
  | "extra_defense"
  | "starter"
  | "backup"
  | "extra_goalie";
export type LineupSlot = "LW" | "C" | "RW" | "LD" | "RD";
export type UnitKind = "PP" | "PK";
export type UnitStrength = "5on4" | "4on4" | "4on5" | "3on5";

export type Franchise = {
  id: number;
  name: string;
  city: string | null;
  leagueSize: LeagueSize;
  notes: string;
  primaryColor: string;
  secondaryColor: string | null;
  createdAt: string;
};

export type Player = {
  id: number;
  franchiseId: number;
  roster: Roster;
  name: string;
  position: Position;
  /** Another position in the same group they can play, e.g. RD for an LD. */
  secondaryPosition: Position | null;
  overall: number;
  /** The most recent past overall, or null when it has never changed. */
  previousOverall: number | null;
  /** Null for players added before ages were tracked. */
  age: number | null;
  potential: string | null;
  confidence: PotentialConfidence | null;
  role: PlayerRole;
  line: number | null;
  slot: LineupSlot | null;
};

export type SpecialTeamsUnit = {
  id: number;
  franchiseId: number;
  roster: Roster;
  kind: UnitKind;
  strength: UnitStrength;
  name: string;
  sortOrder: number;
};

export type UnitPlayerSpot = Player & { spot: number };
export type UnitWithPlayers = SpecialTeamsUnit & { players: UnitPlayerSpot[] };

export type DraftClass = {
  id: number;
  franchiseId: number;
  label: string;
  sortOrder: number;
};

export type DraftPick = {
  id: number;
  draftClassId: number;
  overallPick: number;
  note: string | null;
};

export type PotentialConfidence = "Low" | "Med" | "High" | "Exact";

/** A drafted or signed player not yet on a team. Details are null for names imported before prospects existed. */
export type Prospect = {
  id: number;
  draftClassId: number;
  draftPickId: number | null;
  name: string;
  position: Position | null;
  secondaryPosition: Position | null;
  overall: number | null;
  previousOverall: number | null;
  age: number | null;
  potential: string | null;
  confidence: PotentialConfidence | null;
};

/** One past overall of a player or prospect; the current overall lives on the player or prospect itself. */
export type OverallEntry = { id: number; overall: number };
export type OverallOwner = { playerId: number } | { prospectId: number };

export type DraftClassWithItems = DraftClass & { picks: DraftPick[]; prospects: Prospect[] };

export type ScoutGrade = "A+" | "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D+" | "D" | "D-";

/** A scout, their assigned area (null when unassigned) and their grade in each area they've been graded for. */
export type Scout = {
  id: number;
  franchiseId: number;
  name: string;
  area: string | null;
  /** The scout's own grade, apart from their area grades; null for scouts from before it was tracked. */
  overallGrade: ScoutGrade | null;
  grades: Partial<Record<string, ScoutGrade>>;
};

/** A reminder on the in-game calendar; dates are the game's month and day as MM-DD, with an optional end. */
export type ScoutingReminder = {
  id: number;
  franchiseId: number;
  date: string;
  endDate: string | null;
  label: string;
  isFinal: boolean;
  done: boolean;
};

export type Scouting = { scouts: Scout[]; reminders: ScoutingReminder[] };
