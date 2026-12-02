import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { getDraftClasses } from "@/db/drafts";

import { queryKeys } from "./queryKeys";

export function useDraftClasses(franchiseId: number) {
  const db = useSQLiteContext();
  return useQuery({
    queryKey: queryKeys.draftClasses(franchiseId),
    queryFn: () => getDraftClasses(db, franchiseId),
  });
}
