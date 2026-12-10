import { ChipGroup } from "@/components/ChipGroup";
import { FormField } from "@/components/FormField";
import type { Position } from "@/db/types";
import { secondaryOptions } from "@/lib/lineup";

type SecondaryPositionFieldProps = {
  position: Position | null;
  value: Position | null;
  onChange: (value: Position | null) => void;
};

/** The optional second position for a player or prospect; hidden for goalies and before a position is chosen. */
export function SecondaryPositionField({ position, value, onChange }: SecondaryPositionFieldProps) {
  const options = position ? secondaryOptions(position) : [];
  if (options.length === 0) {
    return null;
  }
  return (
    <FormField label="Secondary position (optional)">
      <ChipGroup<Position | null>
        options={[null, ...options]}
        value={value}
        onChange={onChange}
        labelFor={(option) => option ?? "None"}
      />
    </FormField>
  );
}
