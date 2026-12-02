import { useMutation } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { setLeagueSize } from "@/db/franchises";
import type { LeagueSize } from "@/db/types";

import { useRefreshFranchise } from "./useRefreshFranchise";

export function useSetLeagueSize(franchiseId: number) {
  const db = useSQLiteContext();
  const refresh = useRefreshFranchise(franchiseId);
  return useMutation({
    mutationFn: (leagueSize: LeagueSize) => setLeagueSize(db, franchiseId, leagueSize),
    onSuccess: refresh,
  });
}
