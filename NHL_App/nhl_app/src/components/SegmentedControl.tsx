import { Pressable, Text, View } from "react-native";

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View className="flex-row rounded-lg bg-gray-100 p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={`flex-1 items-center rounded-md py-2 ${selected ? "bg-white" : ""}`}
          >
            <Text className={selected ? "font-semibold" : "text-gray-500"}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
