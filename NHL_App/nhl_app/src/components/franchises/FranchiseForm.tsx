import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, View } from "react-native";

import { FormHeader } from "@/components/FormHeader";
import { BODY, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import { TeamColorPicker, type TeamColors } from "@/components/franchises/TeamColorPicker";
import { SegmentedControl } from "@/components/SegmentedControl";
import type { FranchiseInput } from "@/db/franchises";
import type { Franchise } from "@/db/types";
import { DEFAULT_TEAM_COLOR } from "@/lib/theme";

const MAX_TEXT_LENGTH = 30;
const LEAGUE_OPTIONS = [
  { value: "32", label: "32 teams" },
  { value: "33", label: "33 teams" },
] as const;
const FULL_WIDTH = { width: "100%" } as const;

type FranchiseFormProps = {
  visible: boolean;
  title: string;
  /** The franchise being edited, or null when creating one. */
  franchise: Franchise | null;
  saving: boolean;
  onSubmit: (input: FranchiseInput) => void;
  onCancel: () => void;
};

export function FranchiseForm({ visible, ...props }: FranchiseFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `franchise`. */}
      {visible ? <FranchiseFields {...props} /> : null}
    </Modal>
  );
}

function FranchiseFields({ title, franchise, saving, onSubmit, onCancel }: Omit<FranchiseFormProps, "visible">) {
  const [name, setName] = useState(franchise?.name ?? "");
  const [city, setCity] = useState(franchise?.city ?? "");
  const [leagueSize, setLeagueSize] = useState<"32" | "33">(franchise?.leagueSize === 33 ? "33" : "32");
  const [colors, setColors] = useState<TeamColors>({
    primary: franchise?.primaryColor ?? DEFAULT_TEAM_COLOR,
    secondary: franchise?.secondaryColor ?? null,
  });
  const [focused, setFocused] = useState<"name" | "city" | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const trimmedName = name.trim();
  const nameError = trimmedName === "" ? "Enter a team name" : null;

  const save = () => {
    if (nameError) {
      setShowErrors(true);
      return;
    }
    onSubmit({
      name: trimmedName,
      city: city.trim() || null,
      leagueSize: leagueSize === "33" ? 33 : 32,
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
    });
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={save} />
      <ScrollView contentContainerStyle={BODY} keyboardShouldPersistTaps="handled">
        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Team name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={MAX_TEXT_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus={franchise === null}
            textAlign="center"
            placeholder="e.g. Aliens"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("name")}
            onBlur={() => setFocused(null)}
            style={[INPUT, FULL_WIDTH, focused === "name" && INPUT_FOCUSED]}
          />
          {showErrors && nameError ? <Text className="text-sm text-danger">{nameError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">City (optional)</Text>
          <TextInput
            value={city}
            onChangeText={setCity}
            maxLength={MAX_TEXT_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            textAlign="center"
            placeholder="e.g. Regina"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused("city")}
            onBlur={() => setFocused(null)}
            style={[INPUT, FULL_WIDTH, focused === "city" && INPUT_FOCUSED]}
          />
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">League size</Text>
          <View style={FULL_WIDTH}>
            <SegmentedControl options={LEAGUE_OPTIONS} value={leagueSize} onChange={setLeagueSize} />
          </View>
          <Text className="text-center text-sm text-muted">33 if you created a custom team.</Text>
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Team colours</Text>
          <TeamColorPicker primary={colors.primary} secondary={colors.secondary} onChange={setColors} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
