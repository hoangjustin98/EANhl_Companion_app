import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const TRACK = { flexDirection: "row", borderRadius: 12, padding: 4 } as const;
const SEGMENT = { flex: 1, minHeight: 40, alignItems: "center", justifyContent: "center", borderRadius: 9 } as const;

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  return (
    <View style={[TRACK, { backgroundColor: colors.line }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[SEGMENT, selected && { backgroundColor: colors.accent }]}
          >
            <Text style={{ fontWeight: selected ? "700" : "500", color: selected ? colors.onAccent : colors.muted }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
