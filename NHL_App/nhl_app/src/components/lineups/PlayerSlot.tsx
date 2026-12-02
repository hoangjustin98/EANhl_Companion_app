import { Pressable, Text, View } from "react-native";

import type { Player } from "@/db/types";

type PlayerSlotProps = {
  label: string;
  player: Player | null;
  showPosition?: boolean;
  onPress?: () => void;
};

// Slots share the row's width, but each starts from its content's width, so a long name gets a
// wider column instead of being cut off. Set as a style because Tailwind's flex-auto didn't apply.
const SLOT_SIZING = { flexGrow: 1, flexShrink: 1, flexBasis: "auto" } as const;

export function PlayerSlot({ label, player, showPosition = false, onPress }: PlayerSlotProps) {
  const content = (
    <>
      <Text className="text-xs font-medium uppercase text-gray-400">{label}</Text>
      {player ? (
        <View className="flex-row flex-wrap items-baseline justify-center gap-x-1">
          <Text className="text-center text-base font-semibold">{player.name}</Text>
          <Text className="text-sm text-gray-600">{player.overall}</Text>
          {showPosition ? <Text className="text-xs text-amber-600">{player.position}</Text> : null}
        </View>
      ) : (
        <Text className="text-base italic text-gray-400">Empty</Text>
      )}
    </>
  );

  if (!onPress) {
    return (
      <View style={SLOT_SIZING} className="items-center gap-0.5">
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={SLOT_SIZING}
      className="min-h-16 items-center justify-center gap-1 rounded-lg border border-dashed border-blue-300 px-2 py-3 active:bg-blue-50"
    >
      {content}
    </Pressable>
  );
}
