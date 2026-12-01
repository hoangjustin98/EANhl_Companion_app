import { Text, View } from "react-native";

import type { UnitWithPlayers } from "@/db/types";

export function UnitCard({ unit }: { unit: UnitWithPlayers }) {
  return (
    <View className="gap-2 rounded-xl border border-gray-200 bg-white px-5 py-4">
      <Text className="text-center text-sm font-semibold text-gray-700">{unit.name}</Text>
      {unit.players.length === 0 ? (
        <Text className="text-center text-base italic text-gray-400">Empty</Text>
      ) : (
        <View className="flex-row flex-wrap justify-center gap-x-6 gap-y-2">
          {unit.players.map((player) => (
            <View key={player.id} className="flex-row items-baseline gap-1">
              <Text className="text-base font-semibold">{player.name}</Text>
              <Text className="text-sm text-gray-600">{player.overall}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
