import { Pressable, Text, type ViewStyle } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

type ButtonVariant = "primary" | "outline" | "dashed" | "ghost" | "neutral";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Stretch to the parent's width instead of fitting the label. */
  block?: boolean;
};

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const BASE = {
  minHeight: 48,
  paddingHorizontal: 22,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
} as const;
const LABEL = { fontSize: 16, fontWeight: "600" } as const;

export function Button({ label, onPress, variant = "primary", disabled = false, block = false }: ButtonProps) {
  const { colors } = useTheme();
  const tint = disabled ? colors.faint : variant === "neutral" ? colors.muted : colors.accent;
  const boxes: Record<ButtonVariant, ViewStyle> = {
    primary: { backgroundColor: disabled ? colors.line : colors.accent },
    outline: { borderWidth: 1.5, borderColor: tint },
    dashed: { borderWidth: 1.5, borderStyle: "dashed", borderColor: tint },
    ghost: {},
    neutral: { borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface },
  };
  const box = boxes[variant];
  const textColor = variant === "primary" ? (disabled ? colors.faint : colors.onAccent) : tint;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[BASE, box, block && { alignSelf: "stretch" }]}
      className="active:opacity-70"
    >
      <Text style={[LABEL, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}
