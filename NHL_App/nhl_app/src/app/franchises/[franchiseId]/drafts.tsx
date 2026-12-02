import { Alert, ScrollView } from "react-native";

import { DraftCalculator } from "@/components/drafts/DraftCalculator";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusView } from "@/components/StatusView";
import type { Franchise } from "@/db/types";
import { useSetLeagueSize } from "@/hooks/useDraftMutations";
import { useFranchise } from "@/hooks/useFranchise";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";

const LEAGUE_OPTIONS = [
  { value: "32", label: "32 teams" },
  { value: "33", label: "33 teams" },
] as const;

// Plain style: the contentContainerClassName spacing didn't show on the phone.
const CONTENT = { gap: 20, padding: 16, paddingTop: 8 } as const;

export default function DraftsScreen() {
  const franchiseId = useFranchiseIdParam();
  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <DraftsLoader franchiseId={franchiseId} />;
}

function showSaveError(error: Error) {
  Alert.alert("Couldn't save the change.", error.message);
}

function DraftsLoader({ franchiseId }: { franchiseId: number }) {
  const franchise = useFranchise(franchiseId);
  if (franchise.isPending) {
    return <StatusView kind="loading" />;
  }
  if (franchise.isError) {
    return <StatusView kind="error" message="Couldn't load the draft." detail={franchise.error.message} />;
  }
  if (franchise.data === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <Drafts franchise={franchise.data} />;
}

function Drafts({ franchise }: { franchise: Franchise }) {
  const setLeagueSize = useSetLeagueSize(franchise.id);

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={CONTENT}>
      <SegmentedControl
        options={LEAGUE_OPTIONS}
        value={franchise.leagueSize === 33 ? "33" : "32"}
        onChange={(value) => setLeagueSize.mutate(value === "33" ? 33 : 32, { onError: showSaveError })}
      />
      <DraftCalculator leagueSize={franchise.leagueSize} />
    </ScrollView>
  );
}
