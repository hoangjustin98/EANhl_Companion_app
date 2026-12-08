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

export function confirmRemoveOverall(entry: OverallEntry, onRemove: () => void) {
  Alert.alert(`Remove ${entry.overall} from the history?`, undefined, [
    { text: "Cancel", style: "cancel" },
    { text: "Remove", style: "destructive", onPress: onRemove },
  ]);
}
