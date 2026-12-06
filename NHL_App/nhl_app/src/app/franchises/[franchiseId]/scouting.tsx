import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { SlotSheet, type SheetActionItem } from "@/components/lineups/SlotSheet";
import { RegionCard } from "@/components/scouting/RegionCard";
import { ReminderForm } from "@/components/scouting/ReminderForm";
import { ReminderRow } from "@/components/scouting/ReminderRow";
import { ScoutForm } from "@/components/scouting/ScoutForm";
import { StatusView } from "@/components/StatusView";
import type { ReminderInput, ScoutInput } from "@/db/scouting";
import type { Scout, Scouting, ScoutingReminder } from "@/db/types";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useStartNewSeason } from "@/hooks/useFranchiseMutations";
import { useScouting } from "@/hooks/useScouting";
import {
  useAddReminder,
  useAddScout,
  useDeleteReminder,
  useMoveScout,
  useReleaseScout,
  useSetReminderDone,
  useSetUpScouting,
  useUpdateReminder,
  useUpdateScout,
} from "@/hooks/useScoutingMutations";
import {
  formatReminderRange,
  MAX_SCOUTS,
  nextReminder,
  SCOUT_GRADES,
  SCOUTING_AREAS,
  SCOUTING_REGIONS,
} from "@/lib/scouting";
import { NEW_SEASON_MESSAGE } from "@/lib/season";
import { COLORS } from "@/lib/theme";

// Plain styles: the contentContainerClassName spacing didn't show on the phone.
const CONTENT = { gap: 16, padding: 16, paddingTop: 8, paddingBottom: 48 } as const;
const SECTION = { gap: 10 } as const;
const HEADER = { alignItems: "center", gap: 8 } as const;
const NEUTRAL_BUTTON = {
  minHeight: 48,
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 12,
  borderWidth: 1.5,
  borderColor: COLORS.line,
} as const;

type SheetState =
  | { kind: "scout"; scout: Scout }
  | { kind: "grade"; scout: Scout; area: string }
  | { kind: "reminder"; reminder: ScoutingReminder };
type FormState = { kind: "scout"; scout: Scout | null } | { kind: "reminder"; reminder: ScoutingReminder | null };

export default function ScoutingScreen() {
  const franchiseId = useFranchiseIdParam();
  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <ScoutingLoader franchiseId={franchiseId} />;
}

function showSaveError(error: Error) {
  Alert.alert("Couldn't save the change.", error.message);
}

function ScoutingLoader({ franchiseId }: { franchiseId: number }) {
  const scouting = useScouting(franchiseId);
  if (scouting.isPending) {
    return <StatusView kind="loading" />;
  }
  if (scouting.isError) {
    return <StatusView kind="error" message="Couldn't load scouting." detail={scouting.error.message} />;
  }
  return <ScoutingView franchiseId={franchiseId} data={scouting.data} />;
}

function ScoutingView({ franchiseId, data }: { franchiseId: number; data: Scouting }) {
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const addScout = useAddScout(franchiseId);
  const updateScout = useUpdateScout(franchiseId);
  const moveScout = useMoveScout(franchiseId);
  const releaseScout = useReleaseScout(franchiseId);
  const setUp = useSetUpScouting(franchiseId);
  const addReminder = useAddReminder(franchiseId);
  const updateReminder = useUpdateReminder(franchiseId);
  const deleteReminder = useDeleteReminder(franchiseId);
  const setDone = useSetReminderDone(franchiseId);
  const startNewSeason = useStartNewSeason(franchiseId);

  const { scouts, reminders } = data;
  const full = scouts.length >= MAX_SCOUTS;
  const next = nextReminder(reminders);
  const unassigned = scouts.filter((s) => s.area === null);
  const closeForm = () => setForm(null);

  const submitScout = (input: ScoutInput) => {
    if (form?.kind !== "scout") {
      return;
    }
    if (form.scout) {
      updateScout.mutate({ scoutId: form.scout.id, input }, { onSuccess: closeForm, onError: showSaveError });
    } else {
      addScout.mutate(input, { onSuccess: closeForm, onError: showSaveError });
    }
  };

  const submitReminder = (input: ReminderInput) => {
    if (form?.kind !== "reminder") {
      return;
    }
    if (form.reminder) {
      updateReminder.mutate({ reminder: form.reminder, input }, { onSuccess: closeForm, onError: showSaveError });
    } else {
      addReminder.mutate(input, { onSuccess: closeForm, onError: showSaveError });
    }
  };

  const confirmRelease = (scout: Scout) => {
    setSheet(null);
    Alert.alert(`Release ${scout.name}?`, undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Release", style: "destructive", onPress: () => releaseScout.mutate(scout.id, { onError: showSaveError }) },
    ]);
  };

  const confirmDeleteReminder = (reminder: ScoutingReminder) => {
    setSheet(null);
    Alert.alert(`Delete ${reminder.label}?`, undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteReminder.mutate(reminder.id, { onError: showSaveError }),
      },
    ]);
  };

  const confirmNewSeason = () => {
    Alert.alert("Start a new season?", NEW_SEASON_MESSAGE, [
      { text: "Cancel", style: "cancel" },
      { text: "Start", onPress: () => startNewSeason.mutate(undefined, { onError: showSaveError }) },
    ]);
  };

  const sheetActions = (): SheetActionItem[] => {
    if (sheet?.kind === "reminder") {
      const { reminder } = sheet;
      return [
        { label: "Edit reminder", onPress: () => { setSheet(null); setForm({ kind: "reminder", reminder }); } },
        { label: "Delete reminder", destructive: true, onPress: () => confirmDeleteReminder(reminder) },
      ];
    }
    if (sheet?.kind === "grade") {
      const { scout, area } = sheet;
      return SCOUT_GRADES.map((grade) => ({
        label: grade,
        onPress: () => {
          setSheet(null);
          updateScout.mutate(
            {
              scoutId: scout.id,
              input: {
                name: scout.name,
                area,
                overallGrade: scout.overallGrade,
                grades: { ...scout.grades, [area]: grade },
              },
            },
            { onError: showSaveError },
          );
        },
      }));
    }
    if (sheet?.kind !== "scout") {
      return [];
    }
    const { scout } = sheet;
    const move = (area: string | null) => {
      if (area !== null && !scout.grades[area]) {
        setSheet({ kind: "grade", scout, area });
        return;
      }
      setSheet(null);
      moveScout.mutate({ scoutId: scout.id, area }, { onError: showSaveError });
    };
    return [
      { label: "Edit scout", onPress: () => { setSheet(null); setForm({ kind: "scout", scout }); } },
      ...SCOUTING_AREAS.filter((area) => area !== scout.area).map((area) => ({
        label: `Move to ${area} · ${scout.grades[area] ?? "no grade"}`,
        onPress: () => move(area),
      })),
      ...(scout.area !== null ? [{ label: "Unassign", onPress: () => move(null) }] : []),
      { label: "Release", destructive: true, onPress: () => confirmRelease(scout) },
    ];
  };

  const sheetTitle =
    sheet?.kind === "scout"
      ? sheet.scout.name
      : sheet?.kind === "grade"
        ? `${sheet.scout.name} — Grade for ${sheet.area}`
        : sheet?.kind === "reminder"
        ? `${formatReminderRange(sheet.reminder.date, sheet.reminder.endDate)} · ${sheet.reminder.label}`
        : "";

  return (
    <>
      <ScrollView className="flex-1 bg-bg" contentContainerStyle={CONTENT}>
        <View style={HEADER}>
          <Text className="text-lg font-bold text-fg">
            Scouts: {scouts.length} of {MAX_SCOUTS}
          </Text>
          <Button
            label="+ Add scout"
            variant="outline"
            disabled={full}
            onPress={() => setForm({ kind: "scout", scout: null })}
          />
          {full ? <Text className="text-sm text-muted">All {MAX_SCOUTS} scouts are hired.</Text> : null}
        </View>

        {SCOUTING_REGIONS.map(({ region, areas }) => (
          <RegionCard
            key={region}
            title={region}
            areas={areas.map((area) => ({ area, label: area, scouts: scouts.filter((s) => s.area === area) }))}
            showAreaLabels={areas.length > 1}
            onPressScout={(scout) => setSheet({ kind: "scout", scout })}
          />
        ))}
        {unassigned.length > 0 ? (
          <RegionCard
            title="Unassigned"
            areas={[{ area: null, label: "Unassigned", scouts: unassigned }]}
            showAreaLabels={false}
            onPressScout={(scout) => setSheet({ kind: "scout", scout })}
          />
        ) : null}

        <View style={SECTION}>
          <Text className="mt-4 text-center text-lg font-bold text-fg">Schedule</Text>
          {reminders.length === 0 ? (
            <View style={HEADER}>
              <Text className="text-base text-muted">No schedule yet</Text>
              <Button
                label="Set up scouting"
                disabled={setUp.isPending}
                onPress={() => setUp.mutate(undefined, { onError: showSaveError })}
              />
            </View>
          ) : (
            reminders.map((reminder) => (
              <ReminderRow
                key={reminder.id}
                reminder={reminder}
                isNext={reminder.id === next?.id}
                onToggle={() =>
                  setDone.mutate({ reminderId: reminder.id, done: !reminder.done }, { onError: showSaveError })
                }
                onPress={() => setSheet({ kind: "reminder", reminder })}
              />
            ))
          )}
          <Button
            label="+ Add reminder"
            variant="dashed"
            block
            onPress={() => setForm({ kind: "reminder", reminder: null })}
          />
          <Pressable
            onPress={confirmNewSeason}
            accessibilityRole="button"
            style={NEUTRAL_BUTTON}
            className="bg-surface active:opacity-60"
          >
            <Text className="text-base font-semibold text-muted">Start new season</Text>
          </Pressable>
        </View>
      </ScrollView>

      <SlotSheet visible={sheet !== null} title={sheetTitle} actions={sheetActions()} onClose={() => setSheet(null)} />

      <ScoutForm
        visible={form?.kind === "scout"}
        title={form?.kind === "scout" && form.scout ? "Edit scout" : "Add scout"}
        scout={form?.kind === "scout" ? form.scout : null}
        saving={addScout.isPending || updateScout.isPending}
        onSubmit={submitScout}
        onCancel={closeForm}
      />

      <ReminderForm
        visible={form?.kind === "reminder"}
        title={form?.kind === "reminder" && form.reminder ? "Edit reminder" : "Add reminder"}
        reminder={form?.kind === "reminder" ? form.reminder : null}
        saving={addReminder.isPending || updateReminder.isPending}
        onSubmit={submitReminder}
        onCancel={closeForm}
      />
    </>
  );
}
