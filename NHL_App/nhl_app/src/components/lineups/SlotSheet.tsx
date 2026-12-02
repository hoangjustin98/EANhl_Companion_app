import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import type { Player } from "@/db/types";

// A plain style because contentContainerClassName spacing didn't apply on the phone.
const SHEET_CONTENT = { gap: 10, padding: 16 } as const;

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
};

export function SlotSheet({
  visible,
  title,
  occupant,
  actions,
  candidates,
  emptyCandidatesMessage,
  onPick,
  onClose,
}: SlotSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/30"
        onPress={onClose}
        accessibilityLabel="Close"
      />
      <View className="max-h-[75%] rounded-t-2xl bg-white pb-8">
        <View className="flex-row items-center justify-between border-b border-gray-200 py-2 pl-4 pr-2">
          <Text className="flex-1 text-lg font-semibold" numberOfLines={1}>
            {title}
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            className="min-h-12 justify-center px-3"
          >
            <Text className="text-base text-blue-600">Cancel</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={SHEET_CONTENT}>
          {actions.map((action) => (
            <SheetAction key={action.label} {...action} />
          ))}

          {candidates && onPick ? (
            <Text className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-500">
              {occupant ? "Swap with" : "Choose a player"}
            </Text>
          ) : null}
          {!candidates || !onPick ? null : candidates.length === 0 ? (
            <Text className="py-3 text-base text-gray-500">
              {emptyCandidatesMessage}
            </Text>
          ) : (
            candidates.map(({ player, where }) => (
              <Pressable
                key={player.id}
                onPress={() => onPick(player)}
                accessibilityRole="button"
                className="min-h-14 flex-row items-center justify-between rounded-xl border border-gray-200 px-4 py-3 active:bg-gray-100"
              >
                <View className="flex-row items-baseline gap-2">
                  <Text className="text-lg font-semibold">{player.name}</Text>
                  <Text className="text-base text-gray-600">
                    {player.overall}
                  </Text>
                  <Text className="text-sm text-gray-400">
                    {player.position}
                  </Text>
                </View>
                <Text className="text-sm text-gray-500"> --- {where}</Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function SheetAction({ label, onPress, destructive = false, disabledReason }: SheetActionItem) {
  const disabled = disabledReason !== undefined;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`min-h-14 items-center justify-center rounded-xl border px-4 py-3 ${
        disabled
          ? "border-gray-200"
          : destructive
            ? "border-red-200 active:bg-red-50"
            : "border-blue-200 active:bg-blue-50"
      }`}
    >
      <Text
        className={`text-lg font-medium ${
          disabled ? "text-gray-400" : destructive ? "text-red-600" : "text-blue-600"
        }`}
      >
        {label}
      </Text>
      {disabled ? <Text className="text-sm text-gray-500">{disabledReason}</Text> : null}
    </Pressable>
  );
}
