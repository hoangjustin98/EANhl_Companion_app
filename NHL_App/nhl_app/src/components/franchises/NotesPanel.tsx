import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Button } from "@/components/Button";
import { INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import { COLORS } from "@/lib/theme";

const MAX_NOTES_LENGTH = 2000;

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BACKDROP = [StyleSheet.absoluteFill, { backgroundColor: "rgba(15,23,42,0.4)" }];
const PANEL = {
  gap: 12,
  padding: 16,
  backgroundColor: COLORS.surface,
  borderBottomLeftRadius: 20,
  borderBottomRightRadius: 20,
} as const;
const TEXT_BOX = { height: 200, paddingVertical: 10, fontSize: 16, textAlignVertical: "top" } as const;
const BUTTONS = { flexDirection: "row", justifyContent: "flex-end", gap: 8 } as const;

type NotesPanelProps = {
  text: string;
  onChangeText: (text: string) => void;
  saving: boolean;
  /** Also called when tapping outside the panel. */
  onSave: () => void;
  onCancel: () => void;
};

/** Drops down over the franchise's tabs. */
export function NotesPanel({ text, onChangeText, saving, onSave, onCancel }: NotesPanelProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={BACKDROP} onPress={onSave} accessibilityLabel="Save and close notes" />
      <View style={PANEL}>
        <Text className="text-lg font-bold text-fg">Notes</Text>
        <TextInput
          value={text}
          onChangeText={onChangeText}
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
          <Button label="Cancel" variant="ghost" onPress={onCancel} />
          <Button label="Save" onPress={onSave} disabled={saving} />
        </View>
      </View>
    </View>
  );
}
