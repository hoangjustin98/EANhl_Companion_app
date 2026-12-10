import { useState } from "react";
import { View } from "react-native";

import { ChipGroup } from "@/components/ChipGroup";
import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";
import { FIELD_HALF, FIELD_ROW } from "@/components/formStyles";
import { OverallHistory } from "@/components/OverallHistory";
import { SecondaryPositionField } from "@/components/SecondaryPositionField";
import type { PlayerInput } from "@/db/players";
import type { OverallEntry, Position, PotentialConfidence } from "@/db/types";
import { MAX_AGE, MIN_AGE, validateAge } from "@/lib/age";
import { CONFIDENCES, keepPotential, potentialsFor } from "@/lib/draft";
import { keepSecondary, POSITIONS } from "@/lib/lineup";
import { validateOverall } from "@/lib/overall";

const MAX_NAME_LENGTH = 30;

type PlayerFormProps = {
  visible: boolean;
  title: string;
  initial: PlayerInput;
  saving: boolean;
  /** Past overalls of the player being edited, newest first; empty when adding one. */
  history: OverallEntry[];
  onRemoveHistoryEntry: (entry: OverallEntry) => void;
  onSubmit: (input: PlayerInput) => void;
  onCancel: () => void;
};

export function PlayerForm({ visible, ...props }: PlayerFormProps) {
  return (
    <FormModal visible={visible} onCancel={props.onCancel}>
      <PlayerFields {...props} />
    </FormModal>
  );
}

function PlayerFields({
  title,
  initial,
  saving,
  history,
  onRemoveHistoryEntry,
  onSubmit,
  onCancel,
}: Omit<PlayerFormProps, "visible">) {
  const [name, setName] = useState(initial.name);
  const [position, setPosition] = useState<Position>(initial.position);
  const [secondary, setSecondary] = useState<Position | null>(initial.secondaryPosition);
  const [potential, setPotential] = useState<string | null>(initial.potential);
  const [confidence, setConfidence] = useState<PotentialConfidence | null>(initial.confidence);
  // A new player starts with a blank overall rather than 0.
  const [overallText, setOverallText] = useState(initial.name === "" ? "" : String(initial.overall));
  const [ageText, setAgeText] = useState(initial.age !== null ? String(initial.age) : "");
  const [showErrors, setShowErrors] = useState(false);

  const trimmedName = name.trim();
  const overall = Number(overallText);
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const overallError = validateOverall(overallText);
  // Players added before these fields existed may keep them blank until they're first set.
  const adding = initial.name === "";
  const ageError = validateAge(ageText, adding || initial.age !== null);
  const potentials = potentialsFor(position);
  const potentialMissing = potential === null ? adding || initial.potential !== null : !potentials.includes(potential);
  const potentialError = potentialMissing ? "Choose a potential" : null;
  const confidenceError =
    confidence === null && (adding || initial.confidence !== null) ? "Choose a confidence" : null;

  const choosePosition = (next: Position) => {
    setPosition(next);
    setSecondary(keepSecondary(secondary, next));
    // Potential labels differ between forwards, defense and goalies.
    setPotential(keepPotential(potential, next));
  };

  const save = () => {
    if (nameError || overallError || ageError || potentialError || confidenceError) {
      setShowErrors(true);
      return;
    }
    onSubmit({
      name: trimmedName,
      position,
      secondaryPosition: secondary,
      overall,
      age: ageText.trim() === "" ? null : Number(ageText),
      potential,
      confidence,
    });
  };

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <FormField label="Name" error={showErrors ? nameError : null}>
        <FormInput
          value={name}
          onChangeText={setName}
          maxLength={MAX_NAME_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus={initial.name === ""}
          placeholder="Player name"
        />
      </FormField>

      <FormField label="Position">
        <ChipGroup options={POSITIONS} value={position} onChange={choosePosition} />
      </FormField>

      <SecondaryPositionField position={position} value={secondary} onChange={setSecondary} />

      <View style={FIELD_ROW}>
        <View style={FIELD_HALF}>
          <FormField label="Overall" error={showErrors ? overallError : null}>
            <FormInput
              value={overallText}
              onChangeText={setOverallText}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="0–99"
              width={120}
            />
          </FormField>
        </View>
        <View style={FIELD_HALF}>
          <FormField label="Age" error={showErrors ? ageError : null}>
            <FormInput
              value={ageText}
              onChangeText={setAgeText}
              keyboardType="number-pad"
              maxLength={2}
              placeholder={`${MIN_AGE}–${MAX_AGE}`}
              width={120}
            />
          </FormField>
        </View>
      </View>
      <OverallHistory entries={history} onRemove={onRemoveHistoryEntry} />

      <FormField label="Potential" error={showErrors ? potentialError : null}>
        <ChipGroup options={potentials} value={potential} onChange={setPotential} />
      </FormField>

      <FormField label="Confidence" error={showErrors ? confidenceError : null}>
        <ChipGroup options={CONFIDENCES} value={confidence} onChange={setConfidence} />
      </FormField>
    </FormScreen>
  );
}
