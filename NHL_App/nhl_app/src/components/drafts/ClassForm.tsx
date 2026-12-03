import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, View } from "react-native";

import { FormHeader } from "@/components/FormHeader";
import { BODY, FIELD, INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";

const MAX_LABEL_LENGTH = 30;

type ClassFormProps = {
  visible: boolean;
  title: string;
  initialLabel: string;
  saving: boolean;
  onSubmit: (label: string) => void;
  onCancel: () => void;
};

export function ClassForm({ visible, ...props }: ClassFormProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {/* Remount the field each time the form opens so it starts from `initialLabel`. */}
      {visible ? <ClassFields {...props} /> : null}
    </Modal>
  );
}

function ClassFields({ title, initialLabel, saving, onSubmit, onCancel }: Omit<ClassFormProps, "visible">) {
  const [label, setLabel] = useState(initialLabel);
  const [focused, setFocused] = useState(false);
  const [showError, setShowError] = useState(false);
  const trimmed = label.trim();

  const save = () => {
    if (trimmed === "") {
      setShowError(true);
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={save} />
      <View style={BODY}>
        <View style={FIELD}>
          <Text className="text-base font-semibold text-muted">Class name</Text>
          <TextInput
            value={label}
            onChangeText={setLabel}
            maxLength={MAX_LABEL_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus
            textAlign="center"
            placeholder="e.g. 2027 Draft"
            placeholderTextColor={PLACEHOLDER_COLOR}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={save}
            style={[INPUT, { width: "100%" }, focused && INPUT_FOCUSED]}
          />
          {showError && trimmed === "" ? <Text className="text-sm text-danger">Enter a name</Text> : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
