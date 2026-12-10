import { Pressable, Text, View } from "react-native";

import { OverallChange } from "@/components/OverallChange";
import { useTheme } from "@/components/ThemeProvider";
import type { Player } from "@/db/types";
import { formatPosition } from "@/lib/lineup";

type PlayerSlotProps = {
  label: string;
  player: Player | null;
  showPosition?: boolean;
  onPress?: () => void;
  /** Edit mode: every slot, empty ones too, is tappable and outlined. Otherwise only filled slots respond. */
  editing?: boolean;
};

// Slots share the row's width, but each starts from its content's width, so a long name gets a
// wider column instead of being cut off. Set as a style because Tailwind's flex-auto didn't apply.
const SLOT_SIZING = { flexGrow: 1, flexShrink: 1, flexBasis: "auto", alignItems: "center", gap: 2 } as const;
const EDIT_SLOT = {
  minHeight: 64,
  justifyContent: "center",
  gap: 4,
  borderRadius: 12,
  borderWidth: 1.5,
  borderStyle: "dashed",
  paddingHorizontal: 8,
  paddingVertical: 12,
} as const;
const NAME_ROW = { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", columnGap: 4 } as const;

export function PlayerSlot({ label, player, showPosition = false, onPress, editing = false }: PlayerSlotProps) {
  const { colors } = useTheme();
  const content = (
    <>
      <Text className="text-xs font-semibold uppercase text-faint">{label}</Text>
      {player ? (
        <View style={NAME_ROW}>
          <Text className="text-center text-base font-bold text-fg">{player.name}</Text>
          <Text className="text-sm font-semibold text-muted">{player.overall}</Text>
          <OverallChange current={player.overall} previous={player.previousOverall} />
          {showPosition ? (
            <Text className="text-xs font-semibold text-warning">{formatPosition(player)}</Text>
          ) : null}
        </View>
      ) : (
        <Text className="text-base italic text-faint">Empty</Text>
      )}
    </>
  );

  if (!onPress || (!editing && !player)) {
    return <View style={SLOT_SIZING}>{content}</View>;
  }
  if (!editing) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={SLOT_SIZING} className="active:opacity-60">
        {content}
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[SLOT_SIZING, EDIT_SLOT, { borderColor: colors.accent, backgroundColor: colors.raised }]}
      className="active:opacity-60"
    >
      {content}
    </Pressable>
  );
}
