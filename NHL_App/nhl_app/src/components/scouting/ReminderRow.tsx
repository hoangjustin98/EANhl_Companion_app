import { Pressable, Text, View } from "react-native";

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
  borderRightColor: "#d1d5db",
} as const;
const DETAILS = { flex: 1, gap: 2, paddingHorizontal: 14, paddingVertical: 12 } as const;
const BADGES = { flexDirection: "row", gap: 8 } as const;
const BOX = {
  width: 30,
  height: 30,
  borderRadius: 6,
  borderWidth: 2,
  alignItems: "center",
  justifyContent: "center",
} as const;
const BOX_EMPTY = { borderColor: "#6b7280", backgroundColor: "#ffffff" } as const;
const BOX_CHECKED = { borderColor: "#2563eb", backgroundColor: "#2563eb" } as const;
const TICK = { color: "#ffffff", fontSize: 18, fontWeight: "700", lineHeight: 22 } as const;

type ReminderRowProps = {
  reminder: ScoutingReminder;
  isNext: boolean;
  onToggle: () => void;
  onPress: () => void;
};

/** A reminder with its own check box column on the left; the rest of the row opens its actions. */
export function ReminderRow({ reminder, isNext, onToggle, onPress }: ReminderRowProps) {
  const range = formatReminderRange(reminder.date, reminder.endDate);
  return (
    <View
      style={ROW}
      className={`overflow-hidden rounded-xl border ${isNext ? "border-blue-500" : "border-gray-200"} bg-white`}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminder.done }}
        accessibilityLabel={`${reminder.label}, ${range}`}
        style={STRETCH}
      >
        <View style={[CHECK_AREA, { backgroundColor: reminder.done ? "#eff6ff" : "#f3f4f6" }]}>
          <View style={[BOX, reminder.done ? BOX_CHECKED : BOX_EMPTY]}>
            {reminder.done ? <Text style={TICK}>✓</Text> : null}
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityHint="Edit or delete this reminder"
        style={DETAILS}
        className={isNext ? "bg-blue-50 active:bg-blue-100" : "active:bg-gray-100"}
      >
        <Text className={`text-base font-semibold ${reminder.done ? "text-gray-400" : "text-gray-900"}`}>{range}</Text>
        <Text className={`text-base ${reminder.done ? "text-gray-400 line-through" : "text-gray-700"}`} numberOfLines={1}>
          {reminder.label}
        </Text>
        {isNext || reminder.isFinal ? (
          <View style={BADGES}>
            {isNext ? <Text className="text-xs font-bold uppercase text-blue-600">Next</Text> : null}
            {reminder.isFinal ? <Text className="text-xs font-bold uppercase text-red-600">Final</Text> : null}
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
