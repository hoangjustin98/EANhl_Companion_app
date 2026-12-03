import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormHeader } from "@/components/FormHeader";
import { BODY, CHIPS, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import type { ReminderInput } from "@/db/scouting";
import type { ScoutingReminder } from "@/db/types";
import {
  daysInMonth,
  formatReminderDate,
  monthName,
  parseReminderDate,
  SCOUTING_SEASON_END,
  SEASON_MONTHS,
  seasonKey,
  toReminderDate,
} from "@/lib/scouting";

const MAX_LABEL_LENGTH = 30;

type ReminderFormProps = {
  visible: boolean;
  title: string;
  /** The reminder being edited, or null when adding one. */
  reminder: ScoutingReminder | null;
  saving: boolean;
  onSubmit: (input: ReminderInput) => void;
  onCancel: () => void;
};

export function ReminderForm({ visible, ...props }: ReminderFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `reminder`. */}
      {visible ? <ReminderFields {...props} /> : null}
    </Modal>
  );
}

/** A month and day picked in the form; checks the day against the month and the season's last day. */
function useDateField(initial: string | null) {
  const parsed = initial ? parseReminderDate(initial) : null;
  const [month, setMonth] = useState<number | null>(parsed?.month ?? null);
  const [dayText, setDayText] = useState(parsed ? String(parsed.day) : "");
  const day = Number(dayText);
  const maxDay = month ? daysInMonth(month) : 31;
  const dayValid = dayText.trim() !== "" && Number.isInteger(day) && day >= 1 && day <= maxDay;
  const date = month !== null && dayValid ? toReminderDate(month, day) : null;
  return { month, setMonth, dayText, setDayText, maxDay, dayValid, date };
}

function ReminderFields({ title, reminder, saving, onSubmit, onCancel }: Omit<ReminderFormProps, "visible">) {
  const start = useDateField(reminder?.date ?? null);
  const end = useDateField(reminder?.endDate ?? null);
  const [label, setLabel] = useState(reminder?.label ?? "");
  const [isFinal, setIsFinal] = useState(reminder?.isFinal ?? false);
  const [focused, setFocused] = useState<"startDay" | "endDay" | "label" | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const seasonEnd = formatReminderDate(SCOUTING_SEASON_END);
  const afterSeason = (date: string | null) => date !== null && seasonKey(date) > seasonKey(SCOUTING_SEASON_END);

  let startError: string | null = null;
  if (start.month === null) {
    startError = "Choose a month";
  } else if (!start.dayValid) {
    startError = `Day must be 1–${start.maxDay}`;
  } else if (afterSeason(start.date)) {
    startError = `Scouting ends ${seasonEnd}.`;
  }

  let endError: string | null = null;
  if (end.month !== null) {
    if (!end.dayValid) {
      endError = `Day must be 1–${end.maxDay}`;
    } else if (afterSeason(end.date)) {
      endError = `Scouting ends ${seasonEnd}.`;
    } else if (start.date && end.date && seasonKey(end.date) <= seasonKey(start.date)) {
      endError = "End must be after the start.";
    }
  }

  const trimmedLabel = label.trim();
  const labelError = trimmedLabel === "" ? "Enter a label" : null;

  const save = () => {
    if (startError || endError || labelError || start.date === null) {
      setShowErrors(true);
      return;
    }
    onSubmit({ date: start.date, endDate: end.date, label: trimmedLabel, isFinal });
  };

  const error = (message: string | null) =>
    showErrors && message ? <Text className="text-sm text-red-600">{message}</Text> : null;

  const dayInput = (field: typeof start, focusKey: "startDay" | "endDay") => (
    <TextInput
      value={field.dayText}
      onChangeText={field.setDayText}
      keyboardType="number-pad"
      maxLength={2}
      textAlign="center"
      placeholder={`Day 1–${field.maxDay}`}
      placeholderTextColor={PLACEHOLDER_COLOR}
      onFocus={() => setFocused(focusKey)}
      onBlur={() => setFocused(null)}
      style={[INPUT, { width: 140 }, focused === focusKey && INPUT_FOCUSED]}
    />
  );

  return (
    <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={save} />
      <ScrollView contentContainerStyle={BODY} keyboardShouldPersistTaps="handled">
        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Label</Text>
          <TextInput
            value={label}
            onChangeText={setLabel}
            maxLength={MAX_LABEL_LENGTH}
            autoCapitalize="sentences"
            autoFocus={reminder === null}
            textAlign="center"
            placeholder="e.g. Scouting update"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("label")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: "100%" }, focused === "label" && INPUT_FOCUSED]}
          />
          {error(labelError)}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Starts (in-game date)</Text>
          <View style={CHIPS}>
            {SEASON_MONTHS.map((option) => (
              <Chip
                key={option}
                label={monthName(option)}
                selected={option === start.month}
                onPress={() => start.setMonth(option)}
              />
            ))}
          </View>
          {dayInput(start, "startDay")}
          {error(startError)}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Ends (optional)</Text>
          <View style={CHIPS}>
            <Chip label="No end" selected={end.month === null} onPress={() => end.setMonth(null)} />
            {SEASON_MONTHS.map((option) => (
              <Chip
                key={option}
                label={monthName(option)}
                selected={option === end.month}
                onPress={() => end.setMonth(option)}
              />
            ))}
          </View>
          {end.month !== null ? dayInput(end, "endDay") : null}
          {error(endError)}
          <Text className="text-center text-sm text-gray-500">Scouting ends {seasonEnd} each season.</Text>
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Final deadline</Text>
          <View style={CHIPS}>
            <Chip label="No" selected={!isFinal} onPress={() => setIsFinal(false)} />
            <Chip label="Yes" selected={isFinal} onPress={() => setIsFinal(true)} />
          </View>
          {isFinal && !reminder?.isFinal ? (
            <Text className="text-center text-sm text-gray-500">Any other final reminder stops being final.</Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
