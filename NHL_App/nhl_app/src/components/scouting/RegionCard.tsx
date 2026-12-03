import { Pressable, Text, View } from "react-native";

import type { Scout } from "@/db/types";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const CARD = { gap: 12, paddingHorizontal: 20, paddingVertical: 16 } as const;
const AREA = { gap: 6 } as const;
const SCOUT_ROW = { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 } as const;

type RegionCardProps = {
  title: string;
  /** Each area with the scouts assigned to it; an area of null lists unassigned scouts. */
  areas: { area: string | null; label: string; scouts: Scout[] }[];
  /** Hide the area label when a region has a single area named like the region. */
  showAreaLabels: boolean;
  onPressScout: (scout: Scout) => void;
};

export function RegionCard({ title, areas, showAreaLabels, onPressScout }: RegionCardProps) {
  return (
    <View style={CARD} className="rounded-xl border border-gray-200 bg-white">
      <Text className="text-center text-lg font-semibold">{title}</Text>
      {areas.map(({ area, label, scouts }) => (
        <View key={label} style={AREA}>
          {showAreaLabels ? (
            <Text className="text-xs font-bold uppercase tracking-wide text-gray-500">
              {label} · {scouts.length}
            </Text>
          ) : null}
          {scouts.length === 0 ? (
            <Text className="text-base text-gray-400">No scout</Text>
          ) : (
            scouts.map((scout) => {
              const grade = area ? scout.grades[area] : undefined;
              return (
                <Pressable
                  key={scout.id}
                  onPress={() => onPressScout(scout)}
                  accessibilityRole="button"
                  style={SCOUT_ROW}
                  className="min-h-12 rounded-lg border border-gray-200 px-3 py-2 active:bg-gray-100"
                >
                  <Text className="flex-1 text-base font-medium" numberOfLines={1}>
                    {scout.name}
                  </Text>
                  {area === null ? null : grade ? (
                    <Text className="text-base font-semibold text-gray-700">{grade}</Text>
                  ) : (
                    <Text className="text-sm font-medium text-amber-600">Grade missing</Text>
                  )}
                </Pressable>
              );
            })
          )}
        </View>
      ))}
    </View>
  );
}
