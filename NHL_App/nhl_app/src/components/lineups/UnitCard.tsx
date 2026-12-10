import { View } from "react-native";

import { Card } from "@/components/Card";
import type { UnitWithPlayers } from "@/db/types";
import { formatPosition } from "@/lib/lineup";
import { unitSpots } from "@/lib/specialTeams";

import { CardTitle } from "./CardTitle";
import { PlayerSlot } from "./PlayerSlot";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { gap: 12, paddingHorizontal: 16, paddingVertical: 14 } as const;
const ROWS = { gap: 10 } as const;
const ROW = { flexDirection: "row", gap: 10 } as const;

type UnitCardProps = {
  unit: UnitWithPlayers;
  onPressSpot?: (spot: number) => void;
  editing?: boolean;
};

export function UnitCard({ unit, onPressSpot, editing = false }: UnitCardProps) {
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
        <CardTitle title={unit.name} />
        <View style={ROWS}>
          {rows.map((row) => (
            <View key={row[0]} style={ROW}>
              {row.map((spot) => {
                const player = spots[spot];
                return (
                  <PlayerSlot
                    key={spot}
                    label={player ? formatPosition(player) : ""}
                    player={player}
                    editing={editing}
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
