import { Pressable, Text, View } from "react-native";

import { HEADER } from "@/components/formStyles";
import { useTheme } from "@/components/ThemeProvider";

type FormHeaderProps = { title: string; saving: boolean; onCancel: () => void; onSave: () => void };

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const SIDE = { minHeight: 48, minWidth: 80, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 } as const;
const SAVE = { ...SIDE, minHeight: 40, borderRadius: 999 } as const;

/** The Cancel / title / Save bar at the top of a form. */
export function FormHeader({ title, saving, onCancel, onSave }: FormHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={[HEADER, { paddingTop: 23, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.line }]}>
      <Pressable onPress={onCancel} accessibilityRole="button" style={SIDE} className="active:opacity-60">
        <Text style={{ fontSize: 17, color: colors.muted }}>Cancel</Text>
      </Pressable>
      <Text className="flex-1 text-center text-lg font-bold text-fg" numberOfLines={1}>
        {title}
      </Text>
      <Pressable
        onPress={onSave}
        disabled={saving}
        accessibilityRole="button"
        accessibilityState={{ disabled: saving }}
        style={[SAVE, { backgroundColor: saving ? colors.line : colors.accent }]}
        className="active:opacity-70"
      >
        <Text style={{ fontSize: 17, fontWeight: "700", color: saving ? colors.faint : colors.onAccent }}>Save</Text>
      </Pressable>
    </View>
  );
}
