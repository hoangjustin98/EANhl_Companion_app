import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { useTheme } from "@/components/ThemeProvider";
import type { DraftPick, LeagueSize } from "@/db/types";
import { toRoundPick } from "@/lib/draft";

// Plain styles: the Tailwind gap and width classes didn't apply on the phone.
const ROW = { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 } as const;
const NUMBER = { minWidth: 56, fontSize: 20, fontWeight: "800" } as const;
const PROSPECT = { maxWidth: "40%" } as const;

type PickRowProps = {
  pick: DraftPick;
  leagueSize: LeagueSize;
  prospectName: string | null;
  onPress: () => void;
};

export function PickRow({ pick, leagueSize, prospectName, onPress }: PickRowProps) {
  const { colors } = useTheme();
  const { round, pick: inRound } = toRoundPick(pick.overallPick, leagueSize);
  return (
    <Card>
      <Pressable onPress={onPress} accessibilityRole="button" style={ROW} className="active:opacity-60">
        <Text style={[NUMBER, { color: colors.accent }]}>#{pick.overallPick}</Text>
        <View className="flex-1">
          <Text className="text-base font-semibold text-fg">
            Round {round}, Pick {inRound}
          </Text>
          {pick.note ? (
            <Text className="text-sm text-muted" numberOfLines={1}>
              {pick.note}
            </Text>
          ) : null}
        </View>
        <Text
          style={PROSPECT}
          className={`text-base ${prospectName ? "font-semibold text-fg" : "italic text-faint"}`}
          numberOfLines={1}
        >
          {prospectName ?? "Open"}
        </Text>
      </Pressable>
    </Card>
  );
}
