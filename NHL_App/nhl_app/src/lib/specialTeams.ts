import type { UnitKind, UnitPlayerSpot, UnitStrength, UnitWithPlayers } from "@/db/types";

export const UNIT_SIZE: Record<UnitStrength, number> = {
  "5on4": 5,
  "4on4": 4,
  "4on5": 4,
  "3on5": 3,
};

/** The standard set created by "Set up special teams", in display order within each kind. */
export const DEFAULT_UNITS: readonly { kind: UnitKind; strength: UnitStrength; name: string }[] = [
  { kind: "PP", strength: "5on4", name: "PP1" },
  { kind: "PP", strength: "5on4", name: "PP2" },
  { kind: "PP", strength: "4on4", name: "4M PP1" },
  { kind: "PP", strength: "4on4", name: "4M PP2" },
  { kind: "PK", strength: "4on5", name: "PK1" },
  { kind: "PK", strength: "4on5", name: "PK2" },
  { kind: "PK", strength: "4on5", name: "PK3" },
  { kind: "PK", strength: "3on5", name: "3M PK1" },
  { kind: "PK", strength: "3on5", name: "3M PK2" },
  { kind: "PK", strength: "3on5", name: "3M PK3" },
];

/** The unit's spots in order: the player in each, or null where it's empty. */
export function unitSpots(unit: UnitWithPlayers): (UnitPlayerSpot | null)[] {
  return Array.from({ length: UNIT_SIZE[unit.strength] }, (_, spot) => unit.players.find((p) => p.spot === spot) ?? null);
}

export type SpotWrite = { playerId: number; spot: number; alreadyInUnit: boolean };
export type SpotChangePlan = { writes: SpotWrite[]; removePlayerIds: number[] };

/**
 * What changes when `playerId` is put in `spot`. A player already in the unit swaps with
 * whoever holds the spot; a player from outside takes the spot and its occupant leaves.
 */
export function planSpotChange(unit: UnitWithPlayers, spot: number, playerId: number): SpotChangePlan {
  if (!Number.isInteger(spot) || spot < 0 || spot >= UNIT_SIZE[unit.strength]) {
    throw new Error(`${unit.name} has no spot ${spot + 1}`);
  }
  const occupant = unit.players.find((p) => p.spot === spot);
  const current = unit.players.find((p) => p.id === playerId);

  if (current) {
    if (current.spot === spot) {
      return { writes: [], removePlayerIds: [] };
    }
    const writes: SpotWrite[] = [{ playerId, spot, alreadyInUnit: true }];
    if (occupant) {
      writes.push({ playerId: occupant.id, spot: current.spot, alreadyInUnit: true });
    }
    return { writes, removePlayerIds: [] };
  }

  return {
    writes: [{ playerId, spot, alreadyInUnit: false }],
    removePlayerIds: occupant ? [occupant.id] : [],
  };
}
