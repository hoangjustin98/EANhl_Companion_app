import { Pressable, Text } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

type ChipProps = { label: string; selected: boolean; onPress: () => void };

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const CHIP = {
  minHeight: 48,
  minWidth: 64,
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 999,
  borderWidth: 1.5,
  paddingHorizontal: 16,
} as const;

/** A rounded, selectable option used in forms. */
export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        CHIP,
        selected
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
      className="active:opacity-70"
    >
      <Text style={{ fontSize: 18, fontWeight: selected ? "700" : "500", color: selected ? colors.onAccent : colors.fg }}>
        {label}
      </Text>
    </Pressable>
  );
}
