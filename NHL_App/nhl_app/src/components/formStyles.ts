import { COLORS } from "@/lib/theme";

// Shared form styles as plain styles; some Tailwind layout classes didn't apply on the phone.
export const HEADER = { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, paddingVertical: 8 } as const;
export const BODY = { alignItems: "center", gap: 28, paddingHorizontal: 20, paddingVertical: 24 } as const;
export const FIELD = { width: "100%", maxWidth: 360, alignItems: "center", gap: 8 } as const;
/** Two fields side by side; wrap each in a FIELD_HALF. */
export const FIELD_ROW = { width: "100%", maxWidth: 360, flexDirection: "row", gap: 16 } as const;
export const FIELD_HALF = { flex: 1 } as const;
export const CHIPS = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 } as const;
export const INPUT = {
  minHeight: 52,
  borderWidth: 1.5,
  borderColor: COLORS.line,
  borderRadius: 12,
  backgroundColor: COLORS.raised,
  color: COLORS.fg,
  paddingHorizontal: 12,
  fontSize: 18,
} as const;
export const INPUT_FOCUSED = { borderColor: COLORS.fg, backgroundColor: COLORS.surface } as const;
export const PLACEHOLDER_COLOR = COLORS.faint;
