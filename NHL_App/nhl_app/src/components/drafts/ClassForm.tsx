import { useState } from "react";

import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";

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
    <FormModal visible={visible} onCancel={props.onCancel}>
      <ClassFields {...props} />
    </FormModal>
  );
}

function ClassFields({ title, initialLabel, saving, onSubmit, onCancel }: Omit<ClassFormProps, "visible">) {
  const [label, setLabel] = useState(initialLabel);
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
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <FormField label="Class name" error={showError && trimmed === "" ? "Enter a name" : null}>
        <FormInput
          value={label}
          onChangeText={setLabel}
          maxLength={MAX_LABEL_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus
          placeholder="e.g. 2027 Draft"
          onSubmitEditing={save}
        />
      </FormField>
    </FormScreen>
  );
}
