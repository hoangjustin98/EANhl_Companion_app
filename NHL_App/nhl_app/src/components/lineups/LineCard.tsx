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
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { paddingHorizontal: 16, paddingVertical: 14 } as const;

export function LineCard({ title, slots, onPressSlot }: LineCardProps) {
  const editable = onPressSlot !== undefined;
  return (
    <Card>
      <View style={[BODY, { gap: editable ? 14 : 10 }]}>
        <CardTitle title={title} />
        <View style={{ flexDirection: "row", gap: editable ? 10 : 8 }}>
          {slots.map((slot, index) => (
            <PlayerSlot
              key={`${slot.label}-${index}`}
              {...slot}
              onPress={editable ? () => onPressSlot(index) : undefined}
            />
          ))}
        </View>
      </View>
    </Card>
  );
}
