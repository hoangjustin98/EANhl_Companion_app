import { Text, View } from "react-native";

import type { Player } from "@/db/types";

import { PlayerSlot } from "./PlayerSlot";

export type LineCardSlot = { label: string; player: Player | null; showPosition?: boolean };

type LineCardProps = {
  title: string;
  slots: LineCardSlot[];
  onPressSlot?: (index: number) => void;
};

export function LineCard({ title, slots, onPressSlot }: LineCardProps) {
  const editable = onPressSlot !== undefined;
  return (
    <View className={`rounded-xl border border-gray-200 bg-white px-5 py-4 ${editable ? "gap-4" : "gap-3"}`}>
      <Text className="text-center text-sm font-semibold text-gray-700">{title}</Text>
      <View className={`flex-row ${editable ? "gap-3" : "gap-2"}`}>
        {slots.map((slot, index) => (
          <PlayerSlot
            key={`${slot.label}-${index}`}
            {...slot}
            onPress={editable ? () => onPressSlot(index) : undefined}
          />
        ))}
      </View>
    </View>
  );
}
