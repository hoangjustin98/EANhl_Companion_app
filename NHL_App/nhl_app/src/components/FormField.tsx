import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { FIELD } from "@/components/formStyles";

type FormFieldProps = {
  label: string;
  error?: string | null;
  /** Shown below the error. */
  footer?: ReactNode;
  children: ReactNode;
};

export function FormField({ label, error, footer, children }: FormFieldProps) {
  return (
    <View style={FIELD}>
      <Text className="text-base font-semibold text-muted">{label}</Text>
      {children}
      {error ? <Text className="text-sm text-danger">{error}</Text> : null}
      {footer}
    </View>
  );
}
