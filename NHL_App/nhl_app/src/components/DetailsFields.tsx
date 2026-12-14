import { useState } from "react";
import { Text, View } from "react-native";

import { ChipGroup } from "@/components/ChipGroup";
import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FIELD_HALF, FIELD_ROW } from "@/components/formStyles";
import { OverallHistory } from "@/components/OverallHistory";
import { SecondaryPositionField } from "@/components/SecondaryPositionField";
import type { PlayerInput } from "@/db/players";
import type { OverallEntry, Position, PotentialConfidence } from "@/db/types";
import { MAX_AGE, MIN_AGE, validateAge } from "@/lib/age";
import { CONFIDENCES, keepPotential, potentialsFor } from "@/lib/draft";
import { keepSecondary, POSITIONS } from "@/lib/lineup";
import { MAX_NAME_LENGTH } from "@/lib/name";
import { validateOverall } from "@/lib/overall";

/** The details a player or prospect form starts from; any of them may still be blank. */
export type DetailsValues = {
  name: string;
  position: Position | null;
  secondaryPosition: Position | null;
  overall: number | null;
  age: number | null;
  potential: string | null;
  confidence: PotentialConfidence | null;
};

type DetailsOptions = {
  isNew: boolean;
  /** When false, someone saved before potentials were tracked may keep a blank one. */
  alwaysRequirePotential: boolean;
};

/**
 * The state of the fields players and prospects share. Age, confidence and (unless always
 * required) potential may stay blank when editing someone saved before they were tracked.
 */
export function useDetailsFields(initial: DetailsValues, { isNew, alwaysRequirePotential }: DetailsOptions) {
  const [name, setName] = useState(initial.name);
  const [position, setPosition] = useState(initial.position);
  const [secondary, setSecondary] = useState(initial.secondaryPosition);
  const [overallText, setOverallText] = useState(initial.overall !== null ? String(initial.overall) : "");
  const [ageText, setAgeText] = useState(initial.age !== null ? String(initial.age) : "");
  const [potential, setPotential] = useState(initial.potential);
  const [confidence, setConfidence] = useState(initial.confidence);
  const [showErrors, setShowErrors] = useState(false);

  const trimmedName = name.trim();
  const potentials = position ? potentialsFor(position) : [];
  const potentialRequired = alwaysRequirePotential || isNew || initial.potential !== null;
  const errors = {
    name: trimmedName === "" ? "Enter a name" : null,
    position: position === null ? "Choose a position" : null,
    overall: validateOverall(overallText),
    age: validateAge(ageText, isNew || initial.age !== null),
    potential: (potential === null ? potentialRequired : !potentials.includes(potential)) ? "Choose a potential" : null,
    confidence: confidence === null && (isNew || initial.confidence !== null) ? "Choose a confidence" : null,
  };

  const choosePosition = (next: Position) => {
    setPosition(next);
    setSecondary(keepSecondary(secondary, next));
    // Potential labels differ between forwards, defense and goalies.
    setPotential(keepPotential(potential, next));
  };

  /** The details when every field is valid; otherwise shows the errors and returns null. */
  const read = (): PlayerInput | null => {
    if (Object.values(errors).some((error) => error !== null) || position === null) {
      setShowErrors(true);
      return null;
    }
    return {
      name: trimmedName,
      position,
      secondaryPosition: secondary,
      overall: Number(overallText),
      age: ageText.trim() === "" ? null : Number(ageText),
      potential,
      confidence,
    };
  };

  return {
    name,
    setName,
    position,
    choosePosition,
    secondary,
    setSecondary,
    overallText,
    setOverallText,
    ageText,
    setAgeText,
    potentials,
    potential,
    setPotential,
    confidence,
    setConfidence,
    errors: showErrors ? errors : null,
    read,
  };
}

type DetailsFieldsProps = {
  fields: ReturnType<typeof useDetailsFields>;
  namePlaceholder: string;
  autoFocus: boolean;
  /** Past overalls, newest first; empty when adding. */
  history: OverallEntry[];
  onRemoveHistoryEntry: (entry: OverallEntry) => void;
};

/** Name, positions, overall, age, previous overalls, potential and confidence. */
export function DetailsFields({ fields, namePlaceholder, autoFocus, history, onRemoveHistoryEntry }: DetailsFieldsProps) {
  const { errors } = fields;
  return (
    <>
      <FormField label="Name" error={errors?.name ?? null}>
        <FormInput
          value={fields.name}
          onChangeText={fields.setName}
          maxLength={MAX_NAME_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus={autoFocus}
          placeholder={namePlaceholder}
        />
      </FormField>

      <FormField label="Position" error={errors?.position ?? null}>
        <ChipGroup options={POSITIONS} value={fields.position} onChange={fields.choosePosition} />
      </FormField>

      <SecondaryPositionField position={fields.position} value={fields.secondary} onChange={fields.setSecondary} />

      <View style={FIELD_ROW}>
        <View style={FIELD_HALF}>
          <FormField label="Overall" error={errors?.overall ?? null}>
            <FormInput
              value={fields.overallText}
              onChangeText={fields.setOverallText}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="0–99"
              width={120}
            />
          </FormField>
        </View>
        <View style={FIELD_HALF}>
          <FormField label="Age" error={errors?.age ?? null}>
            <FormInput
              value={fields.ageText}
              onChangeText={fields.setAgeText}
              keyboardType="number-pad"
              maxLength={2}
              placeholder={`${MIN_AGE}–${MAX_AGE}`}
              width={120}
            />
          </FormField>
        </View>
      </View>
      <OverallHistory entries={history} onRemove={onRemoveHistoryEntry} />

      <FormField label="Potential" error={fields.position !== null ? (errors?.potential ?? null) : null}>
        {fields.position === null ? (
          <Text className="text-base text-faint">Choose a position first</Text>
        ) : (
          <ChipGroup options={fields.potentials} value={fields.potential} onChange={fields.setPotential} />
        )}
      </FormField>

      <FormField label="Confidence" error={errors?.confidence ?? null}>
        <ChipGroup options={CONFIDENCES} value={fields.confidence} onChange={fields.setConfidence} />
      </FormField>
    </>
  );
}
