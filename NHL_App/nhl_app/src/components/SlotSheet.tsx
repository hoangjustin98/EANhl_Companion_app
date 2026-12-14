import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { useTheme } from "@/components/ThemeProvider";
import type { Player } from "@/db/types";
import { formatPosition } from "@/lib/lineup";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const SHEET_CONTENT = { gap: 10, padding: 16 } as const;
const BACKDROP = { flex: 1, backgroundColor: "rgba(15,23,42,0.4)" } as const;
const SHEET = { maxHeight: "75%", borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 32 } as const;
const HANDLE = { alignSelf: "center", width: 40, height: 5, borderRadius: 3, marginTop: 8 } as const;
const SHEET_HEADER = {
  flexDirection: "row",
  alignItems: "center",
  borderBottomWidth: 1,
  paddingVertical: 4,
  paddingLeft: 16,
  paddingRight: 8,
} as const;
const HEADER_BUTTON = { minHeight: 48, justifyContent: "center", paddingHorizontal: 12 } as const;
const ROW = {
  minHeight: 56,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  borderRadius: 12,
  borderWidth: 1,
  paddingHorizontal: 16,
  paddingVertical: 12,
} as const;
const ROW_MAIN = { flexDirection: "row", alignItems: "baseline", gap: 8 } as const;
const ACTION = {
  minHeight: 56,
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 12,
  borderWidth: 1.5,
  paddingHorizontal: 16,
  paddingVertical: 12,
} as const;

export type SheetCandidate = { player: Player; where: string };
/** An action button; with `disabledReason` it is greyed out and shows why. */
export type SheetActionItem = { label: string; onPress: () => void; destructive?: boolean; disabledReason?: string };

type SlotSheetProps = {
  visible: boolean;
  title: string;
  actions: SheetActionItem[];
  onClose: () => void;
  /** The player list is shown only when `candidates` and `onPick` are given. */
  occupant?: Player | null;
  candidates?: SheetCandidate[];
  emptyCandidatesMessage?: string;
  onPick?: (player: Player) => void;
  /** Shown above the actions. */
  children?: ReactNode;
};

/** Tapping an action or a player closes the sheet first, so an action can still open another sheet. */
export function SlotSheet({
  visible,
  title,
  occupant,
  actions,
  candidates,
  emptyCandidatesMessage,
  onPick,
  onClose,
  children,
}: SlotSheetProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={BACKDROP} onPress={onClose} accessibilityLabel="Close" />
      <View style={[SHEET, { backgroundColor: colors.surface }]}>
        <View style={[HANDLE, { backgroundColor: colors.line }]} />
        <View style={[SHEET_HEADER, { borderColor: colors.line }]}>
          <Text className="flex-1 text-lg font-bold text-fg" numberOfLines={1}>
            {title}
          </Text>
          <Pressable onPress={onClose} accessibilityRole="button" style={HEADER_BUTTON} className="active:opacity-60">
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.accent }}>Cancel</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={SHEET_CONTENT}>
          {children}
          {actions.map((action) => (
            <SheetAction
              key={action.label}
              {...action}
              onPress={() => {
                onClose();
                action.onPress();
              }}
            />
          ))}

          {candidates && onPick ? (
            <Text className="mt-3 text-xs font-extrabold uppercase tracking-wide text-muted">
              {occupant ? "Swap with" : "Choose a player"}
            </Text>
          ) : null}
          {!candidates || !onPick ? null : candidates.length === 0 ? (
            <Text className="py-3 text-base text-muted">{emptyCandidatesMessage}</Text>
          ) : (
            candidates.map(({ player, where }) => (
              <Pressable
                key={player.id}
                onPress={() => {
                  onClose();
                  onPick(player);
                }}
                accessibilityRole="button"
                style={[ROW, { borderColor: colors.line, backgroundColor: colors.raised }]}
                className="active:opacity-60"
              >
                <View style={ROW_MAIN}>
                  <Text className="text-lg font-bold text-fg">{player.name}</Text>
                  <Text className="text-base font-semibold text-muted">{player.overall}</Text>
                  <Text className="text-sm text-faint">{formatPosition(player)}</Text>
                </View>
                <Text className="text-sm text-muted"> --- {where}</Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function SheetAction({ label, onPress, destructive = false, disabledReason }: SheetActionItem) {
  const { colors } = useTheme();
  const disabled = disabledReason !== undefined;
  const tint = disabled ? colors.faint : destructive ? colors.danger : colors.accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[ACTION, { borderColor: disabled ? colors.line : tint }]}
      className="active:opacity-60"
    >
      <Text style={{ fontSize: 18, fontWeight: "600", color: tint }}>{label}</Text>
      {disabled ? <Text className="text-sm text-muted">{disabledReason}</Text> : null}
    </Pressable>
  );
}
