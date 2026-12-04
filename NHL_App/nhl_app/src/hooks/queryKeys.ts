import type { OverallOwner, Roster } from "@/db/types";

export const queryKeys = {
  franchises: ["franchises"] as const,
  franchise: (id: number) => ["franchises", id] as const,
  roster: (franchiseId: number, roster: Roster) =>
    ["franchises", franchiseId, "roster", roster] as const,
  specialTeams: (franchiseId: number, roster: Roster) =>
    ["franchises", franchiseId, "specialTeams", roster] as const,
  draftClasses: (franchiseId: number) => ["franchises", franchiseId, "draftClasses"] as const,
  scouting: (franchiseId: number) => ["franchises", franchiseId, "scouting"] as const,
  overallHistory: (franchiseId: number, owner: OverallOwner | null) =>
    ["franchises", franchiseId, "overallHistory", owner] as const,
};
