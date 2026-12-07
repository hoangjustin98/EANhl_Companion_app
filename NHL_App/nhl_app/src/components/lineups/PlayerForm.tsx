import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormHeader } from "@/components/FormHeader";
import { BODY, CHIPS, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import { OverallHistory } from "@/components/OverallHistory";
import type { PlayerInput } from "@/db/players";
import type { OverallEntry, Position, PotentialConfidence } from "@/db/types";
import { validateAge } from "@/lib/age";
import { CONFIDENCES, potentialsFor } from "@/lib/draft";

const POSITIONS: Position[] = ["LW", "C", "RW", "LD", "RD", "L/RD", "R/LD", "G"];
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
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `initial`. */}
      {visible ? <FormFields {...props} /> : null}
    </Modal>
  );
}

function FormFields({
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
  const [potential, setPotential] = useState<string | null>(initial.potential);
  const [confidence, setConfidence] = useState<PotentialConfidence | null>(initial.confidence);
  // A new player starts with a blank overall rather than 0.
  const [overallText, setOverallText] = useState(initial.name === "" ? "" : String(initial.overall));
  const [ageText, setAgeText] = useState(initial.age !== null ? String(initial.age) : "");
  const [showErrors, setShowErrors] = useState(false);
  const [focused, setFocused] = useState<"name" | "age" | "overall" | null>(null);

  const trimmedName = name.trim();
  const overall = Number(overallText);
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const overallError =
    overallText.trim() === "" || !Number.isInteger(overall) || overall < 0 || overall > 99
      ? "Overall must be 0–99"
      : null;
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
    // Potential labels differ between forwards, defense and goalies.
    if (potential !== null && !potentialsFor(next).includes(potential)) {
      setPotential(null);
    }
  };

  const save = () => {
    if (nameError || overallError || ageError || potentialError || confidenceError) {
      setShowErrors(true);
      return;
    }
    onSubmit({
      name: trimmedName,
      position,
      overall,
      age: ageText.trim() === "" ? null : Number(ageText),
      potential,
      confidence,
    });
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={save} />

      <ScrollView contentContainerStyle={BODY} keyboardShouldPersistTaps="handled">
        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus={initial.name === ""}
            textAlign="center"
            placeholder="Player name"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("name")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: "100%" }, focused === "name" && INPUT_FOCUSED]}
          />
          {showErrors && nameError ? <Text className="text-sm text-danger">{nameError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Position</Text>
          <View style={CHIPS}>
            {POSITIONS.map((option) => (
              <Chip key={option} label={option} selected={option === position} onPress={() => choosePosition(option)} />
            ))}
          </View>
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Age</Text>
          <TextInput
            value={ageText}
            onChangeText={setAgeText}
            keyboardType="number-pad"
            maxLength={2}
            textAlign="center"
            placeholder="15–50"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("age")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: 120 }, focused === "age" && INPUT_FOCUSED]}
          />
          {showErrors && ageError ? <Text className="text-sm text-danger">{ageError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Overall</Text>
          <TextInput
            value={overallText}
            onChangeText={setOverallText}
            keyboardType="number-pad"
            maxLength={2}
            textAlign="center"
            placeholder="0–99"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("overall")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: 120 }, focused === "overall" && INPUT_FOCUSED]}
          />
          {showErrors && overallError ? <Text className="text-sm text-danger">{overallError}</Text> : null}
          <OverallHistory entries={history} onRemove={onRemoveHistoryEntry} />
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Potential</Text>
          <View style={CHIPS}>
            {potentials.map((option) => (
              <Chip key={option} label={option} selected={option === potential} onPress={() => setPotential(option)} />
            ))}
          </View>
          {showErrors && potentialError ? <Text className="text-sm text-danger">{potentialError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Confidence</Text>
          <View style={CHIPS}>
            {CONFIDENCES.map((option) => (
              <Chip key={option} label={option} selected={option === confidence} onPress={() => setConfidence(option)} />
            ))}
          </View>
          {showErrors && confidenceError ? <Text className="text-sm text-danger">{confidenceError}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
