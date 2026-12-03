import { Text, View } from "react-native";

import { Card } from "@/components/Card";
import type { Player } from "@/db/types";

import { PlayerSlot } from "./PlayerSlot";

export type LineCardSlot = { label: string; player: Player | null; showPosition?: boolean };

type LineCardProps = {
  title: string;
  slots: LineCardSlot[];
  onPressSlot?: (index: number) => void;
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BODY = { paddingHorizontal: 16, paddingVertical: 14 } as const;
const TITLE = { fontSize: 12, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", textAlign: "center" } as const;

export function LineCard({ title, slots, onPressSlot }: LineCardProps) {
  const editable = onPressSlot !== undefined;
  return (
    <Card>
      <View style={[BODY, { gap: editable ? 14 : 10 }]}>
        <Text style={TITLE} className="text-muted">
          {title}
        </Text>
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
