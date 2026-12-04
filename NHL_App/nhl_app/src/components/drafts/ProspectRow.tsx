import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { OverallChange } from "@/components/OverallChange";
import type { DraftPick, LeagueSize, Prospect } from "@/db/types";
import { toRoundPick } from "@/lib/draft";

// Plain styles: the Tailwind gap and width classes didn't apply on the phone.
const ROW = { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 } as const;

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
    <Card>
      <Pressable onPress={onPress} accessibilityRole="button" style={ROW} className="active:opacity-60">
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
      </Pressable>
    </Card>
  );
}
