import { Alert } from "react-native";

import type { OverallEntry } from "@/db/types";

export function showSaveError(error: Error) {
  Alert.alert("Couldn't save the change.", error.message);
}

export function confirmNewSeason(onStart: () => void) {
  Alert.alert(
    "Start a new season?",
    "Every player's and prospect's age goes up by 1, and all scouting reminders will be unchecked.",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Start", onPress: onStart },
    ],
  );
}

type DestructiveAlert = { title: string; message?: string; action: string; onConfirm: () => void };

/** Asks before something that can't be undone. */
export function confirmDestructive({ title, message, action, onConfirm }: DestructiveAlert) {
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: action, style: "destructive", onPress: onConfirm },
  ]);
}

export function confirmRemoveOverall(entry: OverallEntry, onRemove: () => void) {
  confirmDestructive({
    title: `Remove ${entry.overall} from the history?`,
    action: "Remove",
    onConfirm: onRemove,
  });
}
