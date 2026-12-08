import type { Player, Position } from "@/db/types";

export type ForwardLine = { line: number; LW: Player | null; C: Player | null; RW: Player | null };
export type DefensePair = { line: number; LD: Player | null; RD: Player | null };

export type Lineup = {
  forwardLines: ForwardLine[];
  defensePairs: DefensePair[];
  extraForwards: Player[];
  extraDefense: Player[];
  starter: Player | null;
  backup: Player | null;
  extraGoalies: Player[];
};

const DEFAULT_FORWARD_LINES = 4;
const DEFAULT_DEFENSE_PAIRS = 3;

/** Groups one team's players into lines, pairs, goalies and each group's extras. Missing slots are null. */
export function buildLineup(players: Player[]): Lineup {
  const forwards = players.filter((p) => p.role === "forward");
  const defense = players.filter((p) => p.role === "defense");

  const forwardLineCount = Math.max(DEFAULT_FORWARD_LINES, ...forwards.map((p) => p.line ?? 0));
  const defensePairCount = Math.max(DEFAULT_DEFENSE_PAIRS, ...defense.map((p) => p.line ?? 0));

  const inSlot = (group: Player[], line: number, slot: string) =>
    group.find((p) => p.line === line && p.slot === slot) ?? null;

  return {
    forwardLines: range(forwardLineCount).map((line) => ({
      line,
      LW: inSlot(forwards, line, "LW"),
      C: inSlot(forwards, line, "C"),
      RW: inSlot(forwards, line, "RW"),
    })),
    defensePairs: range(defensePairCount).map((line) => ({
      line,
      LD: inSlot(defense, line, "LD"),
      RD: inSlot(defense, line, "RD"),
    })),
    extraForwards: players.filter((p) => p.role === "extra_forward").sort(comparePositions),
    extraDefense: players.filter((p) => p.role === "extra_defense").sort(comparePositions),
    starter: players.find((p) => p.role === "starter") ?? null,
    backup: players.find((p) => p.role === "backup") ?? null,
    extraGoalies: players.filter((p) => p.role === "extra_goalie").sort(comparePositions),
  };
}

/** Every position, in the order forms show them. */
export const POSITIONS: readonly Position[] = ["LW", "C", "RW", "LD", "RD", "L/RD", "R/LD", "G"];

/** Every position, in the order lists sort them. */
export const POSITION_ORDER: readonly Position[] = ["C", "LW", "RW", "LD", "RD", "L/RD", "R/LD", "G"];

type Sortable = { name: string; position: Position | null; overall: number | null };

/** Orders players or prospects by position, then overall high to low, then name; missing details go last. */
export function comparePositions(a: Sortable, b: Sortable): number {
  const rank = (s: Sortable) => (s.position === null ? POSITION_ORDER.length : POSITION_ORDER.indexOf(s.position));
  return rank(a) - rank(b) || (b.overall ?? -1) - (a.overall ?? -1) || a.name.localeCompare(b.name);
}

/** Whether a player's own position fits the slot they're in. L/RD and R/LD fit either D slot. */
export function fitsSlot(player: Player, slot: string): boolean {
  if (player.position === "L/RD" || player.position === "R/LD") {
    return slot === "LD" || slot === "RD";
  }
  return player.position === slot;
}

function range(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i + 1);
}
