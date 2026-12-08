import { Text, View } from "react-native";

import { OverallChange } from "@/components/OverallChange";
import type { DraftPick, LeagueSize, Prospect } from "@/db/types";
import { toRoundPick } from "@/lib/draft";

import { DraftRow } from "./DraftRow";

type ProspectRowProps = {
  prospect: Prospect;
  pick: DraftPick | null;
  leagueSize: LeagueSize;
  onPress: () => void;
};

function details(prospect: Prospect) {
  if (prospect.position === null || prospect.overall === null || prospect.potential === null) {
    return null;
  }
  const potential = prospect.confidence ? `${prospect.potential} (${prospect.confidence})` : prospect.potential;
  return { position: prospect.position, overall: prospect.overall, potential };
}

export function ProspectRow({ prospect, pick, leagueSize, onPress }: ProspectRowProps) {
  const summary = details(prospect);
  const roundPick = pick ? toRoundPick(pick.overallPick, leagueSize) : null;
  return (
    <DraftRow onPress={onPress}>
      <View className="flex-1">
        <Text className="text-lg font-bold text-fg" numberOfLines={1}>
          {prospect.name}
        </Text>
        {summary ? (
          <Text className="text-base text-muted">
            {summary.position} · {summary.overall}
            <OverallChange current={summary.overall} previous={prospect.previousOverall} /> · {summary.potential}
          </Text>
        ) : (
          <Text className="text-sm font-semibold text-warning">Details missing</Text>
        )}
      </View>
      <Text className="text-sm font-semibold text-muted">
        {pick && roundPick ? `#${pick.overallPick} · R${roundPick.round} P${roundPick.pick}` : "No pick"}
      </Text>
    </DraftRow>
  );
}
