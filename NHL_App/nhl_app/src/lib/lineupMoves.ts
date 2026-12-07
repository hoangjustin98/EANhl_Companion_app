import type { LineupSlot, Player, PlayerRole, Position } from "@/db/types";

export type PositionGroup = "F" | "D" | "G";

export type MoveTarget =
  | { kind: "slot"; line: number; slot: LineupSlot }
  | { kind: "starter" }
  | { kind: "backup" }
  | { kind: "extras" };

export type Spot = { role: PlayerRole; line: number | null; slot: LineupSlot | null };
export type Placement = Spot & { playerId: number };

export function positionGroup(position: Position): PositionGroup {
  if (position === "G") return "G";
  if (position === "LD" || position === "RD" || position === "L/RD" || position === "R/LD") return "D";
  return "F";
}

export function roleGroup(role: PlayerRole): PositionGroup {
  if (role === "forward" || role === "extra_forward") return "F";
  if (role === "defense" || role === "extra_defense") return "D";
  return "G";
}

/** The spot outside the lineup for a group: that group's extras. */
export function benchSpot(group: PositionGroup): Spot {
  const role: PlayerRole =
    group === "F" ? "extra_forward" : group === "D" ? "extra_defense" : "extra_goalie";
  return { role, line: null, slot: null };
}

export function spotOf(player: Player): Spot {
  return { role: player.role, line: player.line, slot: player.slot };
}

/** Whether a player is in the dressed lineup: a line slot, starter or backup. */
export function isDressed(player: Player): boolean {
  return player.line !== null || player.role === "starter" || player.role === "backup";
}

/** The target a player currently occupies, for swapping into their place. */
export function targetOf(player: Player): MoveTarget {
  if (player.line !== null && player.slot !== null) {
    return { kind: "slot", line: player.line, slot: player.slot };
  }
  if (player.role === "starter") return { kind: "starter" };
  if (player.role === "backup") return { kind: "backup" };
  return { kind: "extras" };
}

function targetSpot(target: MoveTarget, group: PositionGroup): Spot {
  switch (target.kind) {
    case "slot":
      return { role: group === "D" ? "defense" : "forward", line: target.line, slot: target.slot };
    case "starter":
      return { role: "starter", line: null, slot: null };
    case "backup":
      return { role: "backup", line: null, slot: null };
    case "extras":
      return benchSpot(group);
  }
}

/** Slots, the starter and the backup hold one player; extras hold any number. */
function occupantOf(players: Player[], target: MoveTarget): Player | undefined {
  switch (target.kind) {
    case "slot":
      return players.find((p) => p.line === target.line && p.slot === target.slot);
    case "starter":
      return players.find((p) => p.role === "starter");
    case "backup":
      return players.find((p) => p.role === "backup");
    case "extras":
      return undefined;
  }
}

function sameSpot(a: Spot, b: Spot): boolean {
  return a.role === b.role && a.line === b.line && a.slot === b.slot;
}

/**
 * Where everyone ends up when `playerId` moves to `target` within its own group.
 * If someone already holds the target, they take the mover's old spot (a swap).
 */
export function planMove(players: Player[], playerId: number, target: MoveTarget): Placement[] {
  const mover = players.find((p) => p.id === playerId);
  if (!mover) {
    throw new Error(`Player ${playerId} isn't on this team`);
  }
  const from = spotOf(mover);
  const to = targetSpot(target, roleGroup(mover.role));
  if (sameSpot(from, to)) {
    return [];
  }

  const placements: Placement[] = [{ playerId: mover.id, ...to }];
  const occupant = occupantOf(players, target);
  if (occupant && occupant.id !== mover.id) {
    placements.push({ playerId: occupant.id, ...from });
  }
  return placements;
}

/** Where a newly added player goes: their group's extras, or the first open goalie spot. */
export function placementForNewPlayer(players: Player[], position: Position): Spot {
  const group = positionGroup(position);
  if (group === "G") {
    if (!players.some((p) => p.role === "starter")) return targetSpot({ kind: "starter" }, group);
    if (!players.some((p) => p.role === "backup")) return targetSpot({ kind: "backup" }, group);
  }
  return benchSpot(group);
}

/** The new spot when an edit moves a player to another position group, or null if the group is unchanged. */
export function placementAfterGroupChange(
  players: Player[],
  player: Player,
  newPosition: Position,
): Spot | null {
  if (positionGroup(newPosition) === roleGroup(player.role)) {
    return null;
  }
  const others = players.filter((p) => p.id !== player.id);
  return placementForNewPlayer(others, newPosition);
}
