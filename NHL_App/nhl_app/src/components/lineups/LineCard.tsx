import { Text, View } from "react-native";

import type { Player } from "@/db/types";

import { PlayerSlot } from "./PlayerSlot";

export type LineCardSlot = { label: string; player: Player | null; showPosition?: boolean };

export function LineCard({ title, slots }: { title: string; slots: LineCardSlot[] }) {
  return (
    <View className="gap-2 rounded-xl border border-gray-200 bg-white p-3">
      <Text className="text-sm font-semibold text-gray-700">{title}</Text>
      <View className="flex-row gap-3">
        {slots.map((slot, index) => (
          <PlayerSlot key={`${slot.label}-${index}`} {...slot} />
        ))}
      </View>
    </View>
  );
}
