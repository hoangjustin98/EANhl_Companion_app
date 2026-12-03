import { ActivityIndicator, Text, View } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

type StatusViewProps =
  | { kind: "loading" }
  | { kind: "error"; message: string; detail?: string }
  | { kind: "empty"; message: string };

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const WRAP = { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: 24 } as const;

export function StatusView(props: StatusViewProps) {
  const { colors } = useTheme();
  return (
    <View style={WRAP} className="bg-bg">
      {props.kind === "loading" ? (
        <ActivityIndicator size="large" color={colors.accent} />
      ) : (
        <Text className={`text-center text-base ${props.kind === "error" ? "text-danger" : "text-muted"}`}>
          {props.message}
        </Text>
      )}
      {props.kind === "error" && props.detail ? (
        <Text className="text-center text-sm text-faint">{props.detail}</Text>
      ) : null}
    </View>
  );
}
