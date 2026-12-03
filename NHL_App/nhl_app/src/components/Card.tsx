import type { ReactNode } from "react";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const CARD = { borderRadius: 16, overflow: "hidden" } as const;
const SHADOW = {
  shadowColor: "#0F172A",
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
} as const;
const SECTION = {
  marginTop: 8,
  fontSize: 12,
  fontWeight: "800",
  letterSpacing: 1.4,
  textAlign: "center",
  textTransform: "uppercase",
} as const;

/** A rounded white surface with a soft shadow. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  // The shadow sits on an outer view because `overflow: hidden` clips it on iOS.
  return (
    <View style={[{ borderRadius: CARD.borderRadius, backgroundColor: colors.surface }, SHADOW, style]}>
      <View style={CARD}>{children}</View>
    </View>
  );
}

export function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return <Text style={[SECTION, { color: colors.muted }]}>{title}</Text>;
}
