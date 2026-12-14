import { createContext, useContext, type ReactNode } from "react";

import type { Franchise } from "@/db/types";

const FranchiseContext = createContext<Franchise | null>(null);

/** Gives everything inside it the franchise the franchise layout loaded. */
export function FranchiseProvider({ franchise, children }: { franchise: Franchise; children: ReactNode }) {
  return <FranchiseContext.Provider value={franchise}>{children}</FranchiseContext.Provider>;
}

/** The franchise the current screen is in. Only for screens inside the franchise layout. */
export function useCurrentFranchise(): Franchise {
  const franchise = useContext(FranchiseContext);
  if (!franchise) {
    throw new Error("useCurrentFranchise is only for screens inside a franchise");
  }
  return franchise;
}
