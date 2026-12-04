import { Text } from "react-native";

import { COLORS } from "@/lib/theme";

const CHANGE = { fontSize: 12, fontWeight: "800" } as const;

/** ▲2 in green or ▼1 in red against the last overall; nothing when there's no change to show. */
export function OverallChange({ current, previous }: { current: number; previous: number | null }) {
  if (previous === null || previous === current) {
    return null;
  }
  const up = current > previous;
  return (
    <Text
      style={[CHANGE, { color: up ? COLORS.success : COLORS.danger }]}
      accessibilityLabel={`${up ? "up" : "down"} ${Math.abs(current - previous)} from ${previous}`}
    >
      {up ? "▲" : "▼"}
      {Math.abs(current - previous)}
    </Text>
  );
}
