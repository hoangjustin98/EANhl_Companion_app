import { useState } from "react";
import { Text } from "react-native";

import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";
import type { PickInput } from "@/db/drafts";
import type { LeagueSize } from "@/db/types";
import { maxPick, toRoundPick } from "@/lib/draft";
import { parseWhole } from "@/lib/number";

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
    <FormModal visible={visible} onCancel={props.onCancel}>
      <PickFields {...props} />
    </FormModal>
  );
}

function PickFields({ title, initial, leagueSize, takenPicks, saving, onSubmit, onCancel }: Omit<PickFormProps, "visible">) {
  const [pickText, setPickText] = useState(initial ? String(initial.overallPick) : "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const max = maxPick(leagueSize);
  const pick = parseWhole(pickText, 1, max);
  let pickError: string | null = null;
  if (pick === null) {
    pickError = `Pick must be between 1 and ${max}.`;
  } else if (takenPicks.includes(pick)) {
    pickError = `You already have pick #${pick} in this class.`;
  }
  const roundPick = pick !== null ? toRoundPick(pick, leagueSize) : null;

  const save = () => {
    if (pickError || pick === null) {
      setShowErrors(true);
      return;
    }
    const trimmedNote = note.trim();
    onSubmit({ overallPick: pick, note: trimmedNote === "" ? null : trimmedNote });
  };

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <FormField label="Overall pick" error={showErrors ? pickError : null}>
        <FormInput
          value={pickText}
          onChangeText={setPickText}
          keyboardType="number-pad"
          maxLength={3}
          autoFocus={initial === null}
          placeholder={`1–${max}`}
          width={120}
        />
        {roundPick ? (
          <Text className="text-base text-muted">
            Round {roundPick.round}, Pick {roundPick.pick}
          </Text>
        ) : null}
      </FormField>

      <FormField label="Note (optional)">
        <FormInput
          value={note}
          onChangeText={setNote}
          maxLength={MAX_NOTE_LENGTH}
          autoCorrect={false}
          placeholder="e.g. from Toronto"
        />
      </FormField>
    </FormScreen>
  );
}
