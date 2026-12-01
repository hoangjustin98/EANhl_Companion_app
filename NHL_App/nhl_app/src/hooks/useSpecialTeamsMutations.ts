import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { clearUnitSpot, createDefaultUnits, setUnitSpot } from "@/db/specialTeams";
import type { Roster, UnitWithPlayers } from "@/db/types";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useSetUnitSpot(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ unit, spot, playerId }: { unit: UnitWithPlayers; spot: number; playerId: number }) =>
      setUnitSpot(db, unit, spot, playerId),
    onSuccess: refresh,
  });
}

export function useClearUnitSpot(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: ({ unitId, spot }: { unitId: number; spot: number }) => clearUnitSpot(db, unitId, spot),
    onSuccess: refresh,
  });
}

export function useCreateDefaultUnits(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (roster: Roster) => createDefaultUnits(db, franchiseId, roster),
    onSuccess: refresh,
  });
}
