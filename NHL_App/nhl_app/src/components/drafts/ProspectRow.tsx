import { Text, View } from "react-native";

import { OverallChange } from "@/components/OverallChange";
import type { DraftPick, LeagueSize, Prospect } from "@/db/types";
import { toRoundPick } from "@/lib/draft";
import { formatPosition } from "@/lib/lineup";

import { DraftRow } from "./DraftRow";

type ProspectRowProps = {
  prospect: Prospect;
  pick: DraftPick | null;
  leagueSize: LeagueSize;
  /** Shown above the pick in the All prospects list. */
  classLabel?: string;
  onPress: () => void;
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const PICK = { maxWidth: "40%", alignItems: "flex-end" } as const;

function details(prospect: Prospect) {
  if (prospect.position === null || prospect.overall === null || prospect.potential === null) {
    return null;
  }
  const potential = prospect.confidence ? `${prospect.potential} (${prospect.confidence})` : prospect.potential;
  return {
    position: formatPosition({ position: prospect.position, secondaryPosition: prospect.secondaryPosition }),
    overall: prospect.overall,
    potential,
  };
}

export function ProspectRow({ prospect, pick, leagueSize, classLabel, onPress }: ProspectRowProps) {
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
      <View style={PICK}>
        {classLabel ? (
          <Text className="text-sm font-semibold text-fg" numberOfLines={1}>
            {classLabel}
          </Text>
        ) : null}
        <Text className="text-sm font-semibold text-muted">
          {pick && roundPick ? `#${pick.overallPick} · R${roundPick.round} P${roundPick.pick}` : "No pick"}
        </Text>
      </View>
    </DraftRow>
  );
}
