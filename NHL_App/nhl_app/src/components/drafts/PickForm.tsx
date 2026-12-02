import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, View } from "react-native";

import { FormHeader } from "@/components/FormHeader";
import { BODY, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import type { PickInput } from "@/db/drafts";
import type { LeagueSize } from "@/db/types";
import { maxPick, toRoundPick } from "@/lib/draft";

const MAX_NOTE_LENGTH = 40;

type PickFormProps = {
  visible: boolean;
  title: string;
  initial: PickInput | null;
  leagueSize: LeagueSize;
  /** Pick numbers already in the class, not counting the one being edited. */
  takenPicks: number[];
  saving: boolean;
  onSubmit: (input: PickInput) => void;
  onCancel: () => void;
};

export function PickForm({ visible, ...props }: PickFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `initial`. */}
      {visible ? <PickFields {...props} /> : null}
    </Modal>
  );
}

function PickFields({ title, initial, leagueSize, takenPicks, saving, onSubmit, onCancel }: Omit<PickFormProps, "visible">) {
  const [pickText, setPickText] = useState(initial ? String(initial.overallPick) : "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [focused, setFocused] = useState<"pick" | "note" | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const max = maxPick(leagueSize);
  const pick = Number(pickText);
  const inRange = pickText.trim() !== "" && Number.isInteger(pick) && pick >= 1 && pick <= max;
  let pickError: string | null = null;
  if (!inRange) {
    pickError = `Pick must be between 1 and ${max}.`;
  } else if (takenPicks.includes(pick)) {
    pickError = `You already have pick #${pick} in this class.`;
  }
  const roundPick = inRange ? toRoundPick(pick, leagueSize) : null;

  const save = () => {
    if (pickError) {
      setShowErrors(true);
      return;
    }
    const trimmedNote = note.trim();
    onSubmit({ overallPick: pick, note: trimmedNote === "" ? null : trimmedNote });
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={save} />
      <View style={BODY}>
        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Overall pick</Text>
          <TextInput
            value={pickText}
            onChangeText={setPickText}
            keyboardType="number-pad"
            maxLength={3}
            autoFocus={initial === null}
            textAlign="center"
            placeholder={`1–${max}`}
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("pick")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: 120 }, focused === "pick" && INPUT_FOCUSED]}
          />
          {roundPick ? (
            <Text className="text-base text-gray-600">
              Round {roundPick.round}, Pick {roundPick.pick}
            </Text>
          ) : null}
          {showErrors && pickError ? <Text className="text-sm text-red-600">{pickError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Note (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            maxLength={MAX_NOTE_LENGTH}
            autoCorrect={false}
            textAlign="center"
            placeholder="e.g. from Toronto"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("note")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: "100%" }, focused === "note" && INPUT_FOCUSED]}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
