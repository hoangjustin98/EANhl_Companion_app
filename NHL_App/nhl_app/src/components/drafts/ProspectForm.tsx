import { useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { ChipGroup } from "@/components/ChipGroup";
import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";
import { CHIPS, FIELD_HALF, FIELD_ROW } from "@/components/formStyles";
import { OverallHistory } from "@/components/OverallHistory";
import { SecondaryPositionField } from "@/components/SecondaryPositionField";
import type { ProspectInput } from "@/db/drafts";
import type { OverallEntry, Position, PotentialConfidence, Prospect } from "@/db/types";
import { MAX_AGE, MIN_AGE, validateAge } from "@/lib/age";
import { CONFIDENCES, keepPotential, potentialsFor } from "@/lib/draft";
import { keepSecondary, POSITIONS } from "@/lib/lineup";
import { validateOverall } from "@/lib/overall";

const MAX_NAME_LENGTH = 30;

type PickOption = { id: number; overallPick: number };

type ProspectFormProps = {
  visible: boolean;
  title: string;
  /** The prospect being edited, or null when adding one. */
  prospect: Prospect | null;
  /** The pick a new prospect starts on, e.g. when added from that pick. */
  initialPickId: number | null;
  /** Picks in the class with no other prospect on them. */
  openPicks: PickOption[];
  saving: boolean;
  /** Past overalls of the prospect being edited, newest first; empty when adding one. */
  history: OverallEntry[];
  onRemoveHistoryEntry: (entry: OverallEntry) => void;
  onSubmit: (input: ProspectInput) => void;
  onCancel: () => void;
};

export function ProspectForm({ visible, ...props }: ProspectFormProps) {
  return (
    <FormModal visible={visible} onCancel={props.onCancel}>
      <ProspectFields {...props} />
    </FormModal>
  );
}

function ProspectFields({
  title,
  prospect,
  initialPickId,
  openPicks,
  saving,
  history,
  onRemoveHistoryEntry,
  onSubmit,
  onCancel,
}: Omit<ProspectFormProps, "visible">) {
  const [name, setName] = useState(prospect?.name ?? "");
  const [position, setPosition] = useState<Position | null>(prospect?.position ?? null);
  const [secondary, setSecondary] = useState<Position | null>(prospect?.secondaryPosition ?? null);
  const [overallText, setOverallText] = useState(prospect?.overall != null ? String(prospect.overall) : "");
  const [ageText, setAgeText] = useState(prospect?.age != null ? String(prospect.age) : "");
  const [potential, setPotential] = useState<string | null>(prospect?.potential ?? null);
  const [confidence, setConfidence] = useState<PotentialConfidence | null>(prospect?.confidence ?? null);
  const [pickId, setPickId] = useState<number | null>(prospect ? prospect.draftPickId : initialPickId);
  const [showErrors, setShowErrors] = useState(false);

  const potentials = position ? potentialsFor(position) : [];
  const trimmedName = name.trim();
  const overall = Number(overallText);
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const positionError = position === null ? "Choose a position" : null;
  const overallError = validateOverall(overallText);
  const potentialError = potential === null || !potentials.includes(potential) ? "Choose a potential" : null;
  // Prospects from before ages were tracked may keep a blank age.
  const ageError = validateAge(ageText, prospect === null || prospect.age !== null);
  const confidenceError =
    confidence === null && (prospect === null || prospect.confidence !== null) ? "Choose a confidence" : null;

  const choosePosition = (next: Position) => {
    setPosition(next);
    setSecondary(keepSecondary(secondary, next));
    // Potential labels differ between forwards, defense and goalies.
    setPotential(keepPotential(potential, next));
  };

  const save = () => {
    if (
      nameError ||
      positionError ||
      overallError ||
      ageError ||
      potentialError ||
      confidenceError ||
      position === null ||
      potential === null
    ) {
      setShowErrors(true);
      return;
    }
    const age = ageText.trim() === "" ? null : Number(ageText);
    onSubmit({
      name: trimmedName,
      position,
      secondaryPosition: secondary,
      overall,
      age,
      potential,
      confidence,
      draftPickId: pickId,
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
          autoFocus={prospect === null}
          placeholder="Prospect name"
        />
      </FormField>

      <FormField label="Position" error={showErrors ? positionError : null}>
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

      <FormField label="Potential" error={showErrors && position !== null ? potentialError : null}>
        {position === null ? (
          <Text className="text-base text-faint">Choose a position first</Text>
        ) : (
          <ChipGroup options={potentials} value={potential} onChange={setPotential} />
        )}
      </FormField>

      <FormField label="Confidence" error={showErrors ? confidenceError : null}>
        <ChipGroup options={CONFIDENCES} value={confidence} onChange={setConfidence} />
      </FormField>

      <FormField label="Pick">
        <View style={CHIPS}>
          <Chip label="No pick" selected={pickId === null} onPress={() => setPickId(null)} />
          {openPicks.map((pick) => (
            <Chip
              key={pick.id}
              label={`#${pick.overallPick}`}
              selected={pick.id === pickId}
              onPress={() => setPickId(pick.id)}
            />
          ))}
        </View>
      </FormField>
    </FormScreen>
  );
}
