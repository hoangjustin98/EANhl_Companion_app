import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormHeader } from "@/components/FormHeader";
import { BODY, CHIPS, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import { OverallHistory } from "@/components/OverallHistory";
import type { ProspectInput } from "@/db/drafts";
import type { OverallEntry, Position, PotentialConfidence, Prospect } from "@/db/types";
import { validateAge } from "@/lib/age";
import { CONFIDENCES, potentialsFor } from "@/lib/draft";

const POSITIONS: Position[] = ["LW", "C", "RW", "LD", "RD", "L/RD", "R/LD", "G"];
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
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `prospect`. */}
      {visible ? <ProspectFields {...props} /> : null}
    </Modal>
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
  const [overallText, setOverallText] = useState(prospect?.overall != null ? String(prospect.overall) : "");
  const [ageText, setAgeText] = useState(prospect?.age != null ? String(prospect.age) : "");
  const [potential, setPotential] = useState<string | null>(prospect?.potential ?? null);
  const [confidence, setConfidence] = useState<PotentialConfidence | null>(prospect?.confidence ?? null);
  const [pickId, setPickId] = useState<number | null>(prospect ? prospect.draftPickId : initialPickId);
  const [focused, setFocused] = useState<"name" | "age" | "overall" | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const potentials = position ? potentialsFor(position) : [];
  const trimmedName = name.trim();
  const overall = Number(overallText);
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const positionError = position === null ? "Choose a position" : null;
  const overallError =
    overallText.trim() === "" || !Number.isInteger(overall) || overall < 0 || overall > 99
      ? "Overall must be 0–99"
      : null;
  const potentialError = potential === null || !potentials.includes(potential) ? "Choose a potential" : null;
  // Prospects from before ages were tracked may keep a blank age.
  const ageError = validateAge(ageText, prospect === null || prospect.age !== null);
  const confidenceError =
    confidence === null && (prospect === null || prospect.confidence !== null) ? "Choose a confidence" : null;

  const choosePosition = (next: Position) => {
    setPosition(next);
    // Potential labels differ between forwards, defense and goalies.
    if (potential !== null && !potentialsFor(next).includes(potential)) {
      setPotential(null);
    }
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
    onSubmit({ name: trimmedName, position, overall, age, potential, confidence, draftPickId: pickId });
  };

  const error = (message: string | null) =>
    showErrors && message ? <Text className="text-sm text-danger">{message}</Text> : null;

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
            autoFocus={prospect === null}
            textAlign="center"
            placeholder="Prospect name"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("name")}
            onBlur={() => setFocused(null)}
            style={[INPUT, { width: "100%" }, focused === "name" && INPUT_FOCUSED]}
          />
          {error(nameError)}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Position</Text>
          <View style={CHIPS}>
            {POSITIONS.map((option) => (
              <Chip key={option} label={option} selected={option === position} onPress={() => choosePosition(option)} />
            ))}
          </View>
          {error(positionError)}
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
          {error(ageError)}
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
          {error(overallError)}
          <OverallHistory entries={history} onRemove={onRemoveHistoryEntry} />
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Potential</Text>
          {position === null ? (
            <Text className="text-base text-faint">Choose a position first</Text>
          ) : (
            <View style={CHIPS}>
              {potentials.map((option) => (
                <Chip key={option} label={option} selected={option === potential} onPress={() => setPotential(option)} />
              ))}
            </View>
          )}
          {position !== null ? error(potentialError) : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Confidence</Text>
          <View style={CHIPS}>
            {CONFIDENCES.map((option) => (
              <Chip key={option} label={option} selected={option === confidence} onPress={() => setConfidence(option)} />
            ))}
          </View>
          {error(confidenceError)}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Pick</Text>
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
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
