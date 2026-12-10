import { View } from "react-native";

import { Card } from "@/components/Card";
import type { Player } from "@/db/types";

import { CardTitle } from "./CardTitle";
import { PlayerSlot } from "./PlayerSlot";

export type LineCardSlot = { label: string; player: Player | null; showPosition?: boolean };

type LineCardProps = {
  title: string;
  slots: LineCardSlot[];
  onPressSlot?: (index: number) => void;
  editing?: boolean;
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { paddingHorizontal: 16, paddingVertical: 14 } as const;

export function LineCard({ title, slots, onPressSlot, editing = false }: LineCardProps) {
  return (
    <Card>
      <View style={[BODY, { gap: editing ? 14 : 10 }]}>
        <CardTitle title={title} />
        <View style={{ flexDirection: "row", gap: editing ? 10 : 8 }}>
          {slots.map((slot, index) => (
            <PlayerSlot
              key={`${slot.label}-${index}`}
              {...slot}
              editing={editing}
              onPress={onPressSlot ? () => onPressSlot(index) : undefined}
            />
          ))}
        </View>
      </View>
    </Card>
  );
}
