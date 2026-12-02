import { Pressable, Text, View } from "react-native";

import type { DraftPick, LeagueSize } from "@/db/types";
import { toRoundPick } from "@/lib/draft";

// Plain styles: the Tailwind gap and width classes didn't apply on the phone.
const ROW = { flexDirection: "row", alignItems: "center", gap: 12 } as const;
const NUMBER = { minWidth: 56 } as const;

type PickRowProps = {
  pick: DraftPick;
  leagueSize: LeagueSize;
  prospectName: string | null;
  onPress: () => void;
};

export function PickRow({ pick, leagueSize, prospectName, onPress }: PickRowProps) {
  const { round, pick: inRound } = toRoundPick(pick.overallPick, leagueSize);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={ROW}
      className="min-h-14 rounded-xl border border-gray-200 bg-white px-4 py-3 active:bg-gray-100"
    >
      <Text style={NUMBER} className="text-lg font-semibold">
        #{pick.overallPick}
      </Text>
      <View className="flex-1">
        <Text className="text-base text-gray-700">
          Round {round}, Pick {inRound}
        </Text>
        {pick.note ? (
          <Text className="text-sm text-gray-500" numberOfLines={1}>
            {pick.note}
          </Text>
        ) : null}
      </View>
      <Text
        className={`max-w-[40%] text-base ${prospectName ? "font-medium" : "text-gray-400"}`}
        numberOfLines={1}
      >
        {prospectName ?? "Open"}
      </Text>
    </Pressable>
  );
}
