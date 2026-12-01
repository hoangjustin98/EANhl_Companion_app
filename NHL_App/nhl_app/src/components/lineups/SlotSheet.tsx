import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import type { Player } from "@/db/types";

// A plain style because contentContainerClassName spacing didn't apply on the phone.
const SHEET_CONTENT = { gap: 10, padding: 16 } as const;

export type SheetCandidate = { player: Player; where: string };

type SlotSheetProps = {
  visible: boolean;
  title: string;
  occupant: Player | null;
  candidates: SheetCandidate[];
  emptyCandidatesMessage: string;
  onPick: (player: Player) => void;
  onEdit?: () => void;
  onMoveToExtras?: () => void;
  onRelease?: () => void;
  onClose: () => void;
};

export function SlotSheet({
  visible,
  title,
  occupant,
  candidates,
  emptyCandidatesMessage,
  onPick,
  onEdit,
  onMoveToExtras,
  onRelease,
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
          {occupant && onEdit ? (
            <SheetAction label="Edit details" onPress={onEdit} />
          ) : null}
          {occupant && onMoveToExtras ? (
            <SheetAction label="Move to extras" onPress={onMoveToExtras} />
          ) : null}
          {occupant && onRelease ? (
            <SheetAction label="Release" destructive onPress={onRelease} />
          ) : null}

          <Text className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-500">
            {occupant ? "Swap with" : "Choose a player"}
          </Text>
          {candidates.length === 0 ? (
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

function SheetAction({
  label,
  onPress,
  destructive = false,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={`min-h-14 items-center justify-center rounded-xl border px-4 py-3 ${
        destructive
          ? "border-red-200 active:bg-red-50"
          : "border-blue-200 active:bg-blue-50"
      }`}
    >
      <Text
        className={`text-lg font-medium ${destructive ? "text-red-600" : "text-blue-600"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
