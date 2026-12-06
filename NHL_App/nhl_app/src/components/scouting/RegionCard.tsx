import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { useTheme } from "@/components/ThemeProvider";
import type { Scout } from "@/db/types";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { gap: 12, paddingHorizontal: 16, paddingVertical: 16 } as const;
const AREA = { gap: 6 } as const;
const SCOUT_ROW = {
  minHeight: 48,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 8,
} as const;
const GRADE = { minWidth: 36, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignItems: "center" } as const;

type RegionCardProps = {
  title: string;
  /** Each area with the scouts assigned to it; an area of null lists unassigned scouts. */
  areas: { area: string | null; label: string; scouts: Scout[] }[];
  /** Hide the area label when a region has a single area named like the region. */
  showAreaLabels: boolean;
  onPressScout: (scout: Scout) => void;
};

export function RegionCard({ title, areas, showAreaLabels, onPressScout }: RegionCardProps) {
  const { colors } = useTheme();
  return (
    <Card>
      <View style={BODY}>
        <Text className="text-center text-lg font-bold text-fg">{title}</Text>
        {areas.map(({ area, label, scouts }) => (
          <View key={label} style={AREA}>
            {showAreaLabels ? (
              <Text className="text-xs font-extrabold uppercase tracking-wide text-muted">
                {label} · {scouts.length}
              </Text>
            ) : null}
            {scouts.length === 0 ? (
              <Text className="text-base italic text-faint">No scout</Text>
            ) : (
              scouts.map((scout) => {
                const grade = area ? scout.grades[area] : undefined;
                return (
                  <Pressable
                    key={scout.id}
                    onPress={() => onPressScout(scout)}
                    accessibilityRole="button"
                    style={[SCOUT_ROW, { backgroundColor: colors.raised }]}
                    className="active:opacity-60"
                  >
                    <Text className="flex-1 text-base font-semibold text-fg" numberOfLines={1}>
                      {scout.name}
                      {scout.overallGrade ? <Text className="font-normal text-muted"> · {scout.overallGrade}</Text> : null}
                    </Text>
                    {area === null ? null : grade ? (
                      <View style={[GRADE, { backgroundColor: colors.accent }]}>
                        <Text style={{ fontSize: 15, fontWeight: "800", color: colors.onAccent }}>{grade}</Text>
                      </View>
                    ) : (
                      <Text className="text-sm font-semibold text-warning">Grade missing</Text>
                    )}
                  </Pressable>
                );
              })
            )}
          </View>
        ))}
      </View>
    </Card>
  );
}
