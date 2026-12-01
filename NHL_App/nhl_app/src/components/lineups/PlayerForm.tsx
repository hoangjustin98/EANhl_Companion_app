import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from "react-native";

import type { PlayerInput } from "@/db/players";
import type { Position } from "@/db/types";

const POSITIONS: Position[] = ["LW", "C", "RW", "LD", "RD", "L/RD", "G"];
const MAX_NAME_LENGTH = 30;

// Layout spacing as plain styles; some Tailwind layout classes didn't apply on the phone.
const HEADER = { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, paddingVertical: 8 } as const;
const BODY = { alignItems: "center", gap: 28, paddingHorizontal: 20, paddingVertical: 24 } as const;
const FIELD = { width: "100%", maxWidth: 360, alignItems: "center", gap: 8 } as const;
const CHIPS = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 } as const;
const INPUT = {
  minHeight: 52,
  borderWidth: 2,
  borderColor: "#9ca3af",
  borderRadius: 10,
  backgroundColor: "#f9fafb",
  paddingHorizontal: 12,
  fontSize: 18,
} as const;
const INPUT_FOCUSED = { borderColor: "#2563eb", backgroundColor: "#ffffff" } as const;
const PLACEHOLDER_COLOR = "#9ca3af";

type PlayerFormProps = {
  visible: boolean;
  title: string;
  initial: PlayerInput;
  saving: boolean;
  onSubmit: (input: PlayerInput) => void;
  onCancel: () => void;
};

export function PlayerForm({ visible, title, initial, saving, onSubmit, onCancel }: PlayerFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCancel}>
      {/* Remount the fields each time the form opens so they start from `initial`. */}
      {visible ? (
        <FormFields title={title} initial={initial} saving={saving} onSubmit={onSubmit} onCancel={onCancel} />
      ) : null}
    </Modal>
  );
}

function FormFields({ title, initial, saving, onSubmit, onCancel }: Omit<PlayerFormProps, "visible">) {
  const [name, setName] = useState(initial.name);
  const [position, setPosition] = useState<Position>(initial.position);
  // A new player starts with a blank overall rather than 0.
  const [overallText, setOverallText] = useState(initial.name === "" ? "" : String(initial.overall));
  const [showErrors, setShowErrors] = useState(false);
  const [focused, setFocused] = useState<"name" | "overall" | null>(null);

  const trimmedName = name.trim();
  const overall = Number(overallText);
  const nameError = trimmedName === "" ? "Enter a name" : null;
  const overallError =
    overallText.trim() === "" || !Number.isInteger(overall) || overall < 0 || overall > 99
      ? "Overall must be 0–99"
      : null;

  const save = () => {
    if (nameError || overallError) {
      setShowErrors(true);
      return;
    }
    onSubmit({ name: trimmedName, position, overall });
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={HEADER} className="border-b border-gray-200">
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          className="min-h-12 min-w-20 items-center justify-center rounded-lg px-4 active:bg-gray-100"
        >
          <Text className="text-lg text-blue-600">Cancel</Text>
        </Pressable>
        <Text className="flex-1 text-center text-lg font-semibold" numberOfLines={1}>
          {title}
        </Text>
        <Pressable
          onPress={save}
          disabled={saving}
          accessibilityRole="button"
          className="min-h-12 min-w-20 items-center justify-center rounded-lg px-4 active:bg-blue-50"
        >
          <Text className={`text-lg font-semibold ${saving ? "text-gray-400" : "text-blue-600"}`}>Save</Text>
        </Pressable>
      </View>

      <View style={BODY}>
        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Name</Text>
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
          {showErrors && nameError ? <Text className="text-sm text-red-600">{nameError}</Text> : null}
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Position</Text>
          <View style={CHIPS}>
            {POSITIONS.map((option) => {
              const selected = option === position;
              return (
                <Pressable
                  key={option}
                  onPress={() => setPosition(option)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`min-h-12 min-w-16 items-center justify-center rounded-full border px-4 ${
                    selected ? "border-blue-600 bg-blue-600" : "border-gray-300 active:bg-gray-100"
                  }`}
                >
                  <Text className={`text-lg ${selected ? "font-semibold text-white" : "text-gray-700"}`}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={FIELD}>
          <Text className="text-base font-medium text-gray-600">Overall</Text>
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
          {showErrors && overallError ? <Text className="text-sm text-red-600">{overallError}</Text> : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
