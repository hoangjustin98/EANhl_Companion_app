export const queryKeys = {
  franchises: ["franchises"] as const,
  franchise: (id: number) => ["franchises", id] as const,
  rosterCounts: (franchiseId: number) => ["franchises", franchiseId, "rosterCounts"] as const,
};
