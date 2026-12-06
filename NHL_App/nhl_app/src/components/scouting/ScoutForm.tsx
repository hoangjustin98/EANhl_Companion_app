import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormHeader } from "@/components/FormHeader";
import { BODY, CHIPS, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import { useTheme } from "@/components/ThemeProvider";
import type { ScoutInput } from "@/db/scouting";
import type { Scout, ScoutGrade } from "@/db/types";
import { SCOUT_GRADES, SCOUTING_AREAS, SCOUTING_REGIONS } from "@/lib/scouting";

const MAX_NAME_LENGTH = 30;

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const GRADE_LIST = { width: "100%", maxWidth: 360, gap: 8 } as const;
const GRADE_ROW = {
  minHeight: 48,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  borderRadius: 12,
  borderWidth: 1.5,
  paddingHorizontal: 16,
} as const;

type ScoutFormProps = {
  visible: boolean;
  title: string;
  /** The scout being edited, or null when hiring one. */
  scout: Scout | null;
  saving: boolean;
  onSubmit: (input: ScoutInput) => void;
  onCancel: () => void;
};

export function ScoutForm({ visible, ...props }: ScoutFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the fields each time the form opens so they start from `scout`. */}
      {visible ? <ScoutFields {...props} /> : null}
    </Modal>
  );
}

function ScoutFields({ title, scout, saving, onSubmit, onCancel }: Omit<ScoutFormProps, "visible">) {
  const [name, setName] = useState(scout?.name ?? "");
  const [area, setArea] = useState<string | null>(scout?.area ?? null);
  const [overallGrade, setOverallGrade] = useState<ScoutGrade | null>(scout?.overallGrade ?? null);
  const [grades, setGrades] = useState<Partial<Record<string, ScoutGrade>>>(scout?.grades ?? {});
  const [openArea, setOpenArea] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const { colors } = useTheme();

  const trimmedName = name.trim();
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const gradeError = area !== null && !grades[area] ? `Choose a grade for ${area}` : null;
  // Scouts hired before overall grades were tracked may keep it blank until it's first set.
  const overallError =
    overallGrade === null && (scout === null || scout.overallGrade !== null) ? "Choose an overall grade" : null;

  const setGrade = (gradeArea: string, grade: ScoutGrade | undefined) => {
    setGrades((current) => ({ ...current, [gradeArea]: grade }));
    setOpenArea(null);
  };

  const save = () => {
    if (nameError || overallError || gradeError) {
      setShowErrors(true);
      return;
    }
    onSubmit({ name: trimmedName, area, overallGrade, grades });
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
            autoFocus={scout === null}
            textAlign="center"
            placeholder="Scout name"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[INPUT, { width: "100%" }, focused && INPUT_FOCUSED]}
          />
          {showErrors && nameError ? <Text className="text-sm text-danger">{nameError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Overall grade</Text>
          <View style={CHIPS}>
            {SCOUT_GRADES.map((grade) => (
              <Chip key={grade} label={grade} selected={grade === overallGrade} onPress={() => setOverallGrade(grade)} />
            ))}
          </View>
          {showErrors && overallError ? <Text className="text-sm text-danger">{overallError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Assigned to</Text>
          <View style={CHIPS}>
            <Chip label="Unassigned" selected={area === null} onPress={() => setArea(null)} />
            {SCOUTING_AREAS.map((option) => (
              <Chip key={option} label={option} selected={option === area} onPress={() => setArea(option)} />
            ))}
          </View>
          {showErrors && gradeError ? <Text className="text-sm text-danger">{gradeError}</Text> : null}
        </View>

        <View style={GRADE_LIST}>
          <Text className="text-center text-base font-semibold text-muted">Grades</Text>
          {SCOUTING_REGIONS.map(({ region, areas }) => (
            <View key={region} style={GRADE_LIST}>
              {areas.length > 1 ? (
                <Text className="text-xs font-extrabold uppercase tracking-wide text-muted">{region}</Text>
              ) : null}
              {areas.map((gradeArea) => (
                <View key={gradeArea}>
                  <Pressable
                    onPress={() => setOpenArea(openArea === gradeArea ? null : gradeArea)}
                    accessibilityRole="button"
                    accessibilityLabel={`${gradeArea} grade`}
                    style={[GRADE_ROW, { borderColor: gradeArea === area ? colors.accent : colors.line }]}
                    className="active:opacity-60"
                  >
                    <Text className="text-base text-fg">{gradeArea}</Text>
                    <Text className={`text-base font-bold ${grades[gradeArea] ? "text-fg" : "text-faint"}`}>
                      {grades[gradeArea] ?? "–"}
                    </Text>
                  </Pressable>
                  {openArea === gradeArea ? (
                    <View style={[CHIPS, { paddingVertical: 8 }]}>
                      {SCOUT_GRADES.map((grade) => (
                        <Chip
                          key={grade}
                          label={grade}
                          selected={grades[gradeArea] === grade}
                          onPress={() => setGrade(gradeArea, grade)}
                        />
                      ))}
                      <Chip label="Clear" selected={false} onPress={() => setGrade(gradeArea, undefined)} />
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
