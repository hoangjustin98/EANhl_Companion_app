import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from "react-native";

import type { PlayerInput } from "@/db/players";
import type { Position } from "@/db/types";

const POSITIONS: Position[] = ["LW", "C", "RW", "LD", "RD", "L/RD", "G"];
const MAX_NAME_LENGTH = 30;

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
      <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3">
        <Pressable onPress={onCancel} accessibilityRole="button" className="py-1">
          <Text className="text-blue-600">Cancel</Text>
        </Pressable>
        <Text className="text-base font-semibold">{title}</Text>
        <Pressable onPress={save} disabled={saving} accessibilityRole="button" className="py-1">
          <Text className={saving ? "text-gray-400" : "font-semibold text-blue-600"}>Save</Text>
        </Pressable>
      </View>

      <View className="gap-5 p-4">
        <View className="gap-1">
          <Text className="text-sm font-medium text-gray-600">Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus={initial.name === ""}
            className="rounded-lg border border-gray-300 px-3 py-2 text-base"
          />
          {showErrors && nameError ? <Text className="text-sm text-red-600">{nameError}</Text> : null}
        </View>

        <View className="gap-1">
          <Text className="text-sm font-medium text-gray-600">Position</Text>
          <View className="flex-row flex-wrap gap-2">
            {POSITIONS.map((option) => {
              const selected = option === position;
              return (
                <Pressable
                  key={option}
                  onPress={() => setPosition(option)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`rounded-full border px-3 py-1.5 ${selected ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}
                >
                  <Text className={selected ? "font-semibold text-white" : "text-gray-700"}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-1">
          <Text className="text-sm font-medium text-gray-600">Overall</Text>
          <TextInput
            value={overallText}
            onChangeText={setOverallText}
            keyboardType="number-pad"
            maxLength={2}
            className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-base"
          />
          {showErrors && overallError ? <Text className="text-sm text-red-600">{overallError}</Text> : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
