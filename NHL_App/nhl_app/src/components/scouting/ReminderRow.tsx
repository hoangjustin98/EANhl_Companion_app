import { Pressable, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { useTheme } from "@/components/ThemeProvider";
import type { ScoutingReminder } from "@/db/types";
import { formatReminderRange } from "@/lib/scouting";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const ROW = { flexDirection: "row", alignItems: "stretch" } as const;
const STRETCH = { alignSelf: "stretch" } as const;
// Fills the row's height so the box sits centred with space on every side.
const CHECK_AREA = {
  flex: 1,
  minWidth: 64,
  padding: 16,
  alignItems: "center",
  justifyContent: "center",
  borderRightWidth: 1,
} as const;
const DETAILS = { flex: 1, gap: 2, paddingHorizontal: 14, paddingVertical: 12 } as const;
const BADGES = { flexDirection: "row", gap: 8, marginTop: 4 } as const;
const BADGE = { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 } as const;
const BADGE_TEXT = { fontSize: 11, fontWeight: "800", letterSpacing: 0.8, textTransform: "uppercase" } as const;
const BOX = {
  width: 30,
  height: 30,
  borderRadius: 8,
  borderWidth: 2,
  alignItems: "center",
  justifyContent: "center",
} as const;
const TICK = { fontSize: 18, fontWeight: "700", lineHeight: 22 } as const;

type ReminderRowProps = {
  reminder: ScoutingReminder;
  isNext: boolean;
  onToggle: () => void;
  onPress: () => void;
};

/** A reminder with its own check box column on the left; the rest of the row opens its actions. */
export function ReminderRow({ reminder, isNext, onToggle, onPress }: ReminderRowProps) {
  const { colors } = useTheme();
  const range = formatReminderRange(reminder.date, reminder.endDate);
  return (
    <Card style={isNext && { borderWidth: 2, borderColor: colors.accent }}>
      <View style={ROW}>
        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: reminder.done }}
          accessibilityLabel={`${reminder.label}, ${range}`}
          style={STRETCH}
        >
          <View style={[CHECK_AREA, { backgroundColor: colors.raised, borderRightColor: colors.line }]}>
            <View
              style={[
                BOX,
                reminder.done
                  ? { borderColor: colors.accent, backgroundColor: colors.accent }
                  : { borderColor: colors.faint, backgroundColor: colors.surface },
              ]}
            >
              {reminder.done ? <Text style={[TICK, { color: colors.onAccent }]}>✓</Text> : null}
            </View>
          </View>
        </Pressable>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityHint="Edit or delete this reminder"
          style={DETAILS}
          className="active:opacity-60"
        >
          <Text className={`text-base font-bold ${reminder.done ? "text-faint" : "text-fg"}`}>{range}</Text>
          <Text className={`text-base ${reminder.done ? "text-faint line-through" : "text-muted"}`} numberOfLines={1}>
            {reminder.label}
          </Text>
          {isNext || reminder.isFinal ? (
            <View style={BADGES}>
              {isNext ? (
                <View style={[BADGE, { backgroundColor: colors.accent }]}>
                  <Text style={[BADGE_TEXT, { color: colors.onAccent }]}>Next</Text>
                </View>
              ) : null}
              {reminder.isFinal ? (
                <View style={[BADGE, { backgroundColor: colors.danger }]}>
                  <Text style={[BADGE_TEXT, { color: colors.surface }]}>Final</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </Pressable>
      </View>
    </Card>
  );
}
