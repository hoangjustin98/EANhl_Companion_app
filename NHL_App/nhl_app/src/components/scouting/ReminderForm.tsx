import { useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { ChipGroup } from "@/components/ChipGroup";
import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";
import { CHIPS } from "@/components/formStyles";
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
    <FormModal visible={visible} onCancel={props.onCancel}>
      <ReminderFields {...props} />
    </FormModal>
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

  const dayInput = (field: typeof start) => (
    <FormInput
      value={field.dayText}
      onChangeText={field.setDayText}
      keyboardType="number-pad"
      maxLength={2}
      placeholder={`Day 1–${field.maxDay}`}
      width={140}
    />
  );

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <FormField label="Label" error={showErrors ? labelError : null}>
        <FormInput
          value={label}
          onChangeText={setLabel}
          maxLength={MAX_LABEL_LENGTH}
          autoCapitalize="sentences"
          autoFocus={reminder === null}
          placeholder="e.g. Scouting update"
        />
      </FormField>

      <FormField label="Starts (in-game date)" error={showErrors ? startError : null}>
        <ChipGroup options={SEASON_MONTHS} value={start.month} onChange={start.setMonth} labelFor={monthName} />
        {dayInput(start)}
      </FormField>

      <FormField
        label="Ends (optional)"
        error={showErrors ? endError : null}
        footer={<Text className="text-center text-sm text-muted">Scouting ends {seasonEnd} each season.</Text>}
      >
        <ChipGroup
          options={[null, ...SEASON_MONTHS]}
          value={end.month}
          onChange={end.setMonth}
          labelFor={(month) => (month === null ? "No end" : monthName(month))}
        />
        {end.month !== null ? dayInput(end) : null}
      </FormField>

      <FormField label="Final deadline">
        <View style={CHIPS}>
          <Chip label="No" selected={!isFinal} onPress={() => setIsFinal(false)} />
          <Chip label="Yes" selected={isFinal} onPress={() => setIsFinal(true)} />
        </View>
        {isFinal && !reminder?.isFinal ? (
          <Text className="text-center text-sm text-muted">Any other final reminder stops being final.</Text>
        ) : null}
      </FormField>
    </FormScreen>
  );
}
