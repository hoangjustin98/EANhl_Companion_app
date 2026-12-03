import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import ColorPicker, { HueSlider, InputWidget, Panel1, type ColorFormatsObject } from "reanimated-color-picker";

import { HEADER } from "@/components/formStyles";
import { COLORS, readableText, TEAM_PRESETS } from "@/lib/theme";

export type TeamColors = { primary: string; secondary: string | null };

type TeamColorPickerProps = TeamColors & { onChange: (colors: TeamColors) => void };

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const WRAP = { width: "100%", gap: 14 } as const;
const PREVIEW = { height: 64, borderRadius: 14, overflow: "hidden" } as const;
const PREVIEW_LABEL = { flex: 1, alignItems: "center", justifyContent: "center" } as const;
const PREVIEW_STRIPE = { height: 10 } as const;
const GRID = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 } as const;
const SWATCH = { width: 72, height: 48, borderRadius: 12, borderWidth: 3, padding: 2 } as const;
const SWATCH_INNER = { flex: 1, borderRadius: 8, overflow: "hidden" } as const;
const SHEET_BODY = { gap: 20, padding: 20 } as const;
const TABS = { flexDirection: "row", gap: 12 } as const;
const TAB = { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 2 } as const;
const DOT = { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: COLORS.line } as const;
const PANEL = { height: 220, borderRadius: 12 } as const;
const HUE = { borderRadius: 12 } as const;
const INPUT = { color: COLORS.fg, borderColor: COLORS.line, fontSize: 16 } as const;
const HEADER_SIDE = { minWidth: 72, minHeight: 48, justifyContent: "center", paddingHorizontal: 12 } as const;

function sameColor(a: string | null, b: string | null) {
  return (a ?? "").toUpperCase() === (b ?? "").toUpperCase();
}

/** Preset colour pairs plus a Custom sheet for a primary and optional secondary colour. */
export function TeamColorPicker({ primary, secondary, onChange }: TeamColorPickerProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const preset = TEAM_PRESETS.find((p) => sameColor(p.primary, primary) && sameColor(p.secondary, secondary));

  return (
    <View style={WRAP}>
      <View style={[PREVIEW, { backgroundColor: primary }]}>
        <View style={PREVIEW_LABEL}>
          <Text style={{ color: readableText(primary), fontSize: 17, fontWeight: "700" }}>
            {preset?.label ?? "Custom"}
          </Text>
        </View>
        {secondary ? <View style={[PREVIEW_STRIPE, { backgroundColor: secondary }]} /> : null}
      </View>

      <View style={GRID}>
        {TEAM_PRESETS.map((p) => {
          const selected = p === preset;
          return (
            <Pressable
              key={p.label}
              onPress={() => onChange({ primary: p.primary, secondary: p.secondary })}
              accessibilityRole="button"
              accessibilityLabel={p.label}
              accessibilityState={{ selected }}
              style={[SWATCH, { borderColor: selected ? COLORS.fg : "transparent" }]}
              className="active:opacity-70"
            >
              <View style={SWATCH_INNER}>
                <View style={{ flex: 2, backgroundColor: p.primary }} />
                <View style={{ flex: 1, backgroundColor: p.secondary ?? p.primary }} />
              </View>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setCustomOpen(true)}
          accessibilityRole="button"
          accessibilityState={{ selected: !preset }}
          style={[SWATCH, { borderColor: preset ? "transparent" : COLORS.fg }]}
          className="active:opacity-70"
        >
          <View style={[SWATCH_INNER, { alignItems: "center", justifyContent: "center", backgroundColor: COLORS.raised }]}>
            <Text style={{ color: COLORS.fg, fontSize: 13, fontWeight: "700" }}>Custom</Text>
          </View>
        </Pressable>
      </View>

      <CustomColorSheet
        visible={customOpen}
        primary={primary}
        secondary={secondary}
        onChange={onChange}
        onClose={() => setCustomOpen(false)}
      />
    </View>
  );
}

type CustomColorSheetProps = TeamColorPickerProps & { visible: boolean; onClose: () => void };

function CustomColorSheet({ visible, primary, secondary, onChange, onClose }: CustomColorSheetProps) {
  const [target, setTarget] = useState<"primary" | "secondary">("primary");
  const editing = target === "primary" ? primary : (secondary ?? "#FFFFFF");

  const apply = ({ hex }: ColorFormatsObject) => {
    const color = hex.slice(0, 7).toUpperCase();
    onChange(target === "primary" ? { primary: color, secondary } : { primary, secondary: color });
  };

  const tab = (key: "primary" | "secondary", label: string, color: string | null) => {
    const selected = target === key;
    return (
      <Pressable
        onPress={() => setTarget(key)}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        style={[TAB, { borderColor: selected ? COLORS.fg : COLORS.line, backgroundColor: COLORS.surface }]}
      >
        <View style={[DOT, { backgroundColor: color ?? COLORS.raised }]} />
        <Text style={{ flex: 1, color: COLORS.fg, fontWeight: selected ? "700" : "500" }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
        <View style={[HEADER, { backgroundColor: COLORS.surface, borderBottomWidth: 1, borderColor: COLORS.line }]}>
          <View style={HEADER_SIDE} />
          <Text style={{ flex: 1, textAlign: "center", fontSize: 18, fontWeight: "600", color: COLORS.fg }}>
            Custom colours
          </Text>
          <Pressable onPress={onClose} accessibilityRole="button" style={HEADER_SIDE} className="active:opacity-60">
            <Text style={{ fontSize: 18, fontWeight: "600", color: COLORS.accent, textAlign: "right" }}>Done</Text>
          </Pressable>
        </View>

        <View style={SHEET_BODY}>
          <View style={TABS}>
            {tab("primary", "Primary", primary)}
            {tab("secondary", "Secondary (optional)", secondary)}
          </View>

          {/* Remount when switching colours so the picker starts from the one being edited. */}
          <ColorPicker key={target} value={editing} onCompleteJS={apply} style={{ gap: 20 }}>
            <Panel1 style={PANEL} />
            <HueSlider style={HUE} />
            <InputWidget formats={["HEX"]} disableAlphaChannel inputStyle={INPUT} iconColor={COLORS.muted} />
          </ColorPicker>

          {target === "secondary" && secondary ? (
            <Pressable
              onPress={() => {
                onChange({ primary, secondary: null });
                setTarget("primary");
              }}
              accessibilityRole="button"
              style={{ alignSelf: "center", minHeight: 48, justifyContent: "center", paddingHorizontal: 16 }}
              className="active:opacity-60"
            >
              <Text style={{ color: COLORS.danger, fontSize: 16, fontWeight: "600" }}>Remove secondary</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
