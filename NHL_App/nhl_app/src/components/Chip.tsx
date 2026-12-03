import { Pressable, Text } from "react-native";

type ChipProps = { label: string; selected: boolean; onPress: () => void };

/** A rounded, selectable option used in forms. */
export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`min-h-12 min-w-16 items-center justify-center rounded-full border px-4 ${
        selected ? "border-blue-600 bg-blue-600" : "border-gray-300 active:bg-gray-100"
      }`}
    >
      <Text className={`text-lg ${selected ? "font-semibold text-white" : "text-gray-700"}`}>{label}</Text>
    </Pressable>
  );
}
