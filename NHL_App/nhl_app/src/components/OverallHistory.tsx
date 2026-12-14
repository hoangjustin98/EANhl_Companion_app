import { Pressable, Text, View } from "react-native";

import { confirmRemoveOverall } from "@/components/alerts";
import type { OverallEntry } from "@/db/types";
import { COLORS } from "@/lib/theme";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const WRAP = { width: "100%", alignItems: "center", gap: 6 } as const;
const ENTRIES = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 } as const;
const ENTRY = {
  minHeight: 40,
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
  borderRadius: 999,
  borderWidth: 1,
  borderColor: COLORS.line,
  backgroundColor: COLORS.raised,
  paddingHorizontal: 14,
} as const;

type OverallHistoryProps = { entries: OverallEntry[]; onRemove: (entry: OverallEntry) => void };

/** Past overalls, newest first; tapping one asks before calling `onRemove`. */
export function OverallHistory({ entries, onRemove }: OverallHistoryProps) {
  if (entries.length === 0) {
    return null;
  }
  return (
    <View style={WRAP}>
      <Text className="text-sm font-semibold text-muted">Previous overalls</Text>
      <View style={ENTRIES}>
        {entries.map((entry) => (
          <Pressable
            key={entry.id}
            onPress={() => confirmRemoveOverall(entry, () => onRemove(entry))}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${entry.overall}`}
            style={ENTRY}
            className="active:opacity-60"
          >
            <Text className="text-base font-bold text-fg">{entry.overall}</Text>
            <Text className="text-base text-faint">✕</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
