import type { ReactNode } from "react";
import { Pressable } from "react-native";

import { Card } from "@/components/Card";

// Plain styles: the Tailwind gap and width classes didn't apply on the phone.
const ROW = { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 } as const;

export function DraftRow({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return (
    <Card>
      <Pressable onPress={onPress} accessibilityRole="button" style={ROW} className="active:opacity-60">
        {children}
      </Pressable>
    </Card>
  );
}
