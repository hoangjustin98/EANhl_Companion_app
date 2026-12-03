import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";

const MAX_NOTES_LENGTH = 2000;

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BACKDROP = [StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.3)" }];
const PANEL = {
  gap: 12,
  padding: 16,
  backgroundColor: "#ffffff",
  borderBottomLeftRadius: 16,
  borderBottomRightRadius: 16,
} as const;
const TEXT_BOX = { height: 200, paddingVertical: 10, fontSize: 16, textAlignVertical: "top" } as const;
const BUTTONS = { flexDirection: "row", justifyContent: "flex-end", gap: 8 } as const;

type NotesPanelProps = {
  notes: string;
  saving: boolean;
  onSave: (notes: string) => void;
  onClose: () => void;
};

/** Drops down over the franchise's tabs; mount it only while open so it starts from the saved notes. */
export function NotesPanel({ notes, saving, onSave, onClose }: NotesPanelProps) {
  const [text, setText] = useState(notes);
  const [focused, setFocused] = useState(false);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={BACKDROP} onPress={onClose} accessibilityLabel="Close notes" />
      <View style={PANEL}>
        <Text className="text-lg font-semibold">Notes</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
          maxLength={MAX_NOTES_LENGTH}
          placeholder="Re-signings, trade ideas, anything to remember…"
          placeholderTextColor={PLACEHOLDER_COLOR}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[INPUT, TEXT_BOX, focused && INPUT_FOCUSED]}
        />
        <View style={BUTTONS}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            className="min-h-12 min-w-20 items-center justify-center rounded-lg px-4 active:bg-gray-100"
          >
            <Text className="text-lg text-blue-600">Cancel</Text>
          </Pressable>
          <Pressable
            onPress={() => onSave(text)}
            disabled={saving}
            accessibilityRole="button"
            className="min-h-12 min-w-20 items-center justify-center rounded-lg bg-blue-600 px-4 active:bg-blue-700"
          >
            <Text className="text-lg font-semibold text-white">Save</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
