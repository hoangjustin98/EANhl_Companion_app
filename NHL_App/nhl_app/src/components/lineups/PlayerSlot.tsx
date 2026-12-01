import { Text, View } from "react-native";

import type { Player } from "@/db/types";

type PlayerSlotProps = {
  label: string;
  player: Player | null;
  showPosition?: boolean;
};

export function PlayerSlot({ label, player, showPosition = false }: PlayerSlotProps) {
  return (
    <View className="flex-1 gap-0.5">
      <Text className="text-xs font-medium uppercase text-gray-400">{label}</Text>
      {player ? (
        <View className="flex-row flex-wrap items-baseline gap-x-1">
          <Text className="text-base font-semibold" numberOfLines={1}>
            {player.name}
          </Text>
          <Text className="text-sm text-gray-600">{player.overall}</Text>
          {showPosition ? <Text className="text-xs text-amber-600">{player.position}</Text> : null}
        </View>
      ) : (
        <Text className="text-base italic text-gray-400">Empty</Text>
      )}
    </View>
  );
}
