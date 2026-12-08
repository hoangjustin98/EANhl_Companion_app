import { clearUnitSpot, setUnitSpot } from "@/db/specialTeams";
import type { UnitWithPlayers } from "@/db/types";

import { useFranchiseMutation } from "./useFranchiseMutation";

export function useSetUnitSpot(franchiseId: number) {
  return useFranchiseMutation(
    franchiseId,
    (db, { unit, spot, playerId }: { unit: UnitWithPlayers; spot: number; playerId: number }) =>
      setUnitSpot(db, unit, spot, playerId),
  );
}

export function useClearUnitSpot(franchiseId: number) {
  return useFranchiseMutation(franchiseId, (db, { unitId, spot }: { unitId: number; spot: number }) =>
    clearUnitSpot(db, unitId, spot),
  );
}
