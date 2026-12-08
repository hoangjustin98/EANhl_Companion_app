import { View } from "react-native";

import { Chip } from "@/components/Chip";
import { CHIPS } from "@/components/formStyles";

type ChipGroupProps<T extends string | number | null> = {
  /** Include null for a "none" choice, and name it in `labelFor`. */
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  labelFor?: (option: T) => string;
};

/** A wrapping list of chips with at most one selected. */
export function ChipGroup<T extends string | number | null>({
  options,
  value,
  onChange,
  labelFor = String,
}: ChipGroupProps<T>) {
  return (
    <View style={CHIPS}>
      {options.map((option) => (
        <Chip
          key={String(option)}
          label={labelFor(option)}
          selected={option === value}
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  );
}
