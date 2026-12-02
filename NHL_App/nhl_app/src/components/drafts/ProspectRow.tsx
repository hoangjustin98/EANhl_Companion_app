import { Pressable, Text, View } from "react-native";

import type { DraftPick, LeagueSize, Prospect } from "@/db/types";
import { toRoundPick } from "@/lib/draft";

// Plain styles: the Tailwind gap and width classes didn't apply on the phone.
const ROW = { flexDirection: "row", alignItems: "center", gap: 12 } as const;

type ProspectRowProps = {
  prospect: Prospect;
  pick: DraftPick | null;
  leagueSize: LeagueSize;
  onPress: () => void;
};

function details(prospect: Prospect): string | null {
  if (prospect.position === null || prospect.overall === null || prospect.potential === null) {
    return null;
  }
  const potential = prospect.confidence ? `${prospect.potential} (${prospect.confidence})` : prospect.potential;
  return `${prospect.position} · ${prospect.overall} · ${potential}`;
}

export function ProspectRow({ prospect, pick, leagueSize, onPress }: ProspectRowProps) {
  const summary = details(prospect);
  const roundPick = pick ? toRoundPick(pick.overallPick, leagueSize) : null;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={ROW}
      className="min-h-14 rounded-xl border border-gray-200 bg-white px-4 py-3 active:bg-gray-100"
    >
      <View className="flex-1">
        <Text className="text-lg font-semibold" numberOfLines={1}>
          {prospect.name}
        </Text>
        {summary ? (
          <Text className="text-base text-gray-600">{summary}</Text>
        ) : (
          <Text className="text-sm font-medium text-amber-600">Details missing</Text>
        )}
      </View>
      <Text className="text-sm text-gray-500">
        {pick && roundPick ? `#${pick.overallPick} · R${roundPick.round} P${roundPick.pick}` : "No pick"}
      </Text>
    </Pressable>
  );
}
