import { SegmentedControl } from "@/components/SegmentedControl";
import type { LeagueSize } from "@/db/types";

const OPTIONS = [
  { value: "32", label: "32 teams" },
  { value: "33", label: "33 teams" },
] as const;

type LeagueSizeControlProps = { value: LeagueSize; onChange: (value: LeagueSize) => void };

export function LeagueSizeControl({ value, onChange }: LeagueSizeControlProps) {
  return (
    <SegmentedControl
      options={OPTIONS}
      value={value === 33 ? "33" : "32"}
      onChange={(option) => onChange(option === "33" ? 33 : 32)}
    />
  );
}
