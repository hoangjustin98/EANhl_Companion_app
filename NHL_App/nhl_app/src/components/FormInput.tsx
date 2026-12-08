import { useState } from "react";
import { TextInput, type TextInputProps } from "react-native";

import { INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";

type FormInputProps = Omit<TextInputProps, "style" | "onFocus" | "onBlur"> & { width?: number | "100%" };

/** A centred text box that highlights while focused. */
export function FormInput({ width = "100%", ...props }: FormInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      textAlign="center"
      placeholderTextColor={PLACEHOLDER_COLOR}
      {...props}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[INPUT, { width }, focused && INPUT_FOCUSED]}
    />
  );
}
