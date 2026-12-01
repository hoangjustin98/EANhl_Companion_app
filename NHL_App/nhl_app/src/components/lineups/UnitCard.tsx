import { Text, View } from "react-native";

import type { UnitWithPlayers } from "@/db/types";
import { unitSpots } from "@/lib/specialTeams";

import { PlayerSlot } from "./PlayerSlot";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const ROWS = { gap: 12 } as const;
const ROW = { flexDirection: "row", gap: 12 } as const;

type UnitCardProps = {
  unit: UnitWithPlayers;
  onPressSpot?: (spot: number) => void;
};

export function UnitCard({ unit, onPressSpot }: UnitCardProps) {
  const spots = unitSpots(unit);
  // 5 spots → 3 + 2, 4 → 2 + 2, 3 → one row.
  const perRow = spots.length === 4 ? 2 : 3;
  const rows: number[][] = [];
  for (let i = 0; i < spots.length; i += perRow) {
    rows.push(spots.slice(i, i + perRow).map((_, j) => i + j));
  }

  return (
    <View className="gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4">
      <Text className="text-center text-sm font-semibold text-gray-700">{unit.name}</Text>
      <View style={ROWS}>
        {rows.map((row) => (
          <View key={row[0]} style={ROW}>
            {row.map((spot) => {
              const player = spots[spot];
              return (
                <PlayerSlot
                  key={spot}
                  label={player?.position ?? ""}
                  player={player}
                  onPress={onPressSpot ? () => onPressSpot(spot) : undefined}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
