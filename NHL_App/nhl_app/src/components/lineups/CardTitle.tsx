import { Text } from "react-native";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const TITLE = { fontSize: 12, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", textAlign: "center" } as const;

export function CardTitle({ title }: { title: string }) {
  return (
    <Text style={TITLE} className="text-muted">
      {title}
    </Text>
  );
}
