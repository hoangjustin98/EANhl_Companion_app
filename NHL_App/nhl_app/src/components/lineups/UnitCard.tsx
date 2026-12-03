import { Text, View } from "react-native";

import { Card } from "@/components/Card";
import type { UnitWithPlayers } from "@/db/types";
import { unitSpots } from "@/lib/specialTeams";

import { PlayerSlot } from "./PlayerSlot";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { gap: 12, paddingHorizontal: 16, paddingVertical: 14 } as const;
const TITLE = { fontSize: 12, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", textAlign: "center" } as const;
const ROWS = { gap: 10 } as const;
const ROW = { flexDirection: "row", gap: 10 } as const;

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
    <Card>
      <View style={BODY}>
        <Text style={TITLE} className="text-muted">
          {unit.name}
        </Text>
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
    </Card>
  );
}
