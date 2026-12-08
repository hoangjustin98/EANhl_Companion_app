import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView } from "react-native";

import { FormHeader } from "@/components/FormHeader";
import { BODY } from "@/components/formStyles";

type FormModalProps = { visible: boolean; onCancel: () => void; children: ReactNode };

/** Mounts its children only while open, so a form's fields start fresh each time. */
export function FormModal({ visible, onCancel, children }: FormModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCancel}>
      {visible ? children : null}
    </Modal>
  );
}

type FormScreenProps = {
  title: string;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
  children: ReactNode;
};

/** Keyboard handling, the Cancel / title / Save bar, and the scrolling body of a form. */
export function FormScreen({ title, saving, onCancel, onSave, children }: FormScreenProps) {
  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FormHeader title={title} saving={saving} onCancel={onCancel} onSave={onSave} />
      <ScrollView contentContainerStyle={BODY} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
