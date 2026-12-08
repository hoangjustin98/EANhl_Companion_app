import { deleteOverallEntry } from "@/db/overallHistory";

import { useFranchiseMutation } from "./useFranchiseMutation";

export function useDeleteOverallEntry(franchiseId: number) {
  return useFranchiseMutation(franchiseId, deleteOverallEntry);
}
