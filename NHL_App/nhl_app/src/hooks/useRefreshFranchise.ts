import { useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "./queryKeys";

/** Refetches everything loaded for a franchise; call after any write to it. */
export function useRefreshFranchise(franchiseId: number) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.franchise(franchiseId) });
}
