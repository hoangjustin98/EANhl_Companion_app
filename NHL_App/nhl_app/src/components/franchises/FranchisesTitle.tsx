import { useRef } from "react";
import { Alert, Text } from "react-native";

import { useTheme } from "@/components/ThemeProvider";

const TAPS_NEEDED = 10;
const MAX_PAUSE_MS = 1000;

// Matches the header's own title, which a custom title doesn't inherit.
const TITLE = { fontSize: 20, fontWeight: "500" } as const;

/** The start screen's title, with a surprise after enough quick taps. */
export function FranchisesTitle({ children }: { children: string }) {
  const { colors } = useTheme();
  const taps = useRef(0);
  const lastTap = useRef(0);

  const countTap = () => {
    const now = Date.now();
    taps.current = now - lastTap.current > MAX_PAUSE_MS ? 1 : taps.current + 1;
    lastTap.current = now;
    if (taps.current === TAPS_NEEDED) {
      taps.current = 0;
      Alert.alert("Happy Birthday Rachel!! I love you <3");
    }
  };

  return (
    <Text
      onPress={countTap}
      suppressHighlighting
      accessibilityRole="header"
      style={[TITLE, { color: colors.fg }]}
    >
      {children}
    </Text>
  );
}
