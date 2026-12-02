import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import { ClassForm } from "@/components/drafts/ClassForm";
import { DraftCalculator } from "@/components/drafts/DraftCalculator";
import { PickForm } from "@/components/drafts/PickForm";
import { PickRow } from "@/components/drafts/PickRow";
import { ProspectForm } from "@/components/drafts/ProspectForm";
import { ProspectRow } from "@/components/drafts/ProspectRow";
import { SlotSheet, type SheetActionItem } from "@/components/lineups/SlotSheet";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusView } from "@/components/StatusView";
import type { PickInput, ProspectInput } from "@/db/drafts";
import type { DraftClassWithItems, DraftPick, Franchise, Prospect, Roster } from "@/db/types";
import { useDraftClasses } from "@/hooks/useDraftClasses";
import {
  useAddDraftClass,
  useAddPick,
  useAddProspect,
  useDeleteDraftClass,
  useDeletePick,
  useDeleteProspect,
  useRenameDraftClass,
  useSetLeagueSize,
  useSignProspect,
  useUpdatePick,
  useUpdateProspect,
} from "@/hooks/useDraftMutations";
import { useFranchise } from "@/hooks/useFranchise";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { canJoinTeam, toRoundPick } from "@/lib/draft";

const LEAGUE_OPTIONS = [
  { value: "32", label: "32 teams" },
  { value: "33", label: "33 teams" },
] as const;

// Plain styles: the contentContainerClassName spacing didn't show on the phone.
const CONTENT = { gap: 20, padding: 16, paddingTop: 8 } as const;
const CHIP_ROW = { gap: 10, paddingVertical: 2 } as const;
const SECTION = { gap: 10 } as const;

type SheetState = { kind: "class" } | { kind: "pick"; pick: DraftPick } | { kind: "prospect"; prospect: Prospect };
type FormState =
  | { kind: "class"; mode: "add" | "rename" }
  | { kind: "pick"; pick: DraftPick | null }
  | { kind: "prospect"; prospect: Prospect | null; pickId?: number };

export default function DraftsScreen() {
  const franchiseId = useFranchiseIdParam();
  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <DraftsLoader franchiseId={franchiseId} />;
}

function showSaveError(error: Error) {
  Alert.alert("Couldn't save the change.", error.message);
}

function DraftsLoader({ franchiseId }: { franchiseId: number }) {
  const franchise = useFranchise(franchiseId);
  const classes = useDraftClasses(franchiseId);
  if (franchise.isPending || classes.isPending) {
    return <StatusView kind="loading" />;
  }
  if (franchise.isError || classes.isError) {
    const error = franchise.error ?? classes.error;
    return <StatusView kind="error" message="Couldn't load the draft." detail={error?.message} />;
  }
  if (franchise.data === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <Drafts franchise={franchise.data} classes={classes.data} />;
}

function Drafts({ franchise, classes }: { franchise: Franchise; classes: DraftClassWithItems[] }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const setLeagueSize = useSetLeagueSize(franchise.id);
  const addClass = useAddDraftClass(franchise.id);
  const renameClass = useRenameDraftClass(franchise.id);
  const deleteClass = useDeleteDraftClass(franchise.id);
  const addPick = useAddPick(franchise.id);
  const updatePick = useUpdatePick(franchise.id);
  const deletePick = useDeletePick(franchise.id);
  const addProspect = useAddProspect(franchise.id);
  const updateProspect = useUpdateProspect(franchise.id);
  const deleteProspect = useDeleteProspect(franchise.id);
  const signProspect = useSignProspect(franchise.id);

  // Falls back to the first class when nothing is chosen yet or the chosen one was deleted.
  const selected = classes.find((c) => c.id === selectedId) ?? classes[0] ?? null;
  const pickNumbers = selected ? selected.picks.map((p) => p.overallPick) : [];

  const prospectFor = (pick: DraftPick) =>
    selected?.prospects.find((prospect) => prospect.draftPickId === pick.id) ?? null;

  const closeForm = () => setForm(null);

  const submitClass = (label: string) => {
    if (form?.kind !== "class") {
      return;
    }
    if (form.mode === "add") {
      addClass.mutate(label, { onSuccess: (id) => { setSelectedId(id); closeForm(); }, onError: showSaveError });
    } else if (selected) {
      renameClass.mutate({ classId: selected.id, label }, { onSuccess: closeForm, onError: showSaveError });
    }
  };

  const submitPick = (input: PickInput) => {
    if (form?.kind !== "pick" || !selected) {
      return;
    }
    if (form.pick) {
      updatePick.mutate({ pickId: form.pick.id, input }, { onSuccess: closeForm, onError: showSaveError });
    } else {
      addPick.mutate({ classId: selected.id, input }, { onSuccess: closeForm, onError: showSaveError });
    }
  };

  const pickFor = (prospect: Prospect) =>
    selected?.picks.find((pick) => pick.id === prospect.draftPickId) ?? null;

  // Picks no other prospect holds, plus the edited prospect's own pick.
  const openPicksFor = (prospect: Prospect | null) =>
    selected
      ? selected.picks.filter(
          (pick) => pick.id === prospect?.draftPickId || !selected.prospects.some((p) => p.draftPickId === pick.id),
        )
      : [];

  const submitProspect = (input: ProspectInput) => {
    if (form?.kind !== "prospect" || !selected) {
      return;
    }
    if (form.prospect) {
      updateProspect.mutate({ prospectId: form.prospect.id, input }, { onSuccess: closeForm, onError: showSaveError });
    } else {
      addProspect.mutate({ classId: selected.id, input }, { onSuccess: closeForm, onError: showSaveError });
    }
  };

  const confirmSign = (prospect: Prospect, roster: Roster) => {
    setSheet(null);
    Alert.alert(`Add ${prospect.name} to the ${roster}?`, "They'll leave the draft list.", [
      { text: "Cancel", style: "cancel" },
      { text: "Add", onPress: () => signProspect.mutate({ prospect, roster }, { onError: showSaveError }) },
    ]);
  };

  const confirmDeleteProspect = (prospect: Prospect) => {
    setSheet(null);
    Alert.alert(`Delete ${prospect.name}?`, undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteProspect.mutate(prospect.id, { onError: showSaveError }) },
    ]);
  };

  const confirmDeleteClass = (draftClass: DraftClassWithItems) => {
    setSheet(null);
    Alert.alert(`Delete ${draftClass.label}?`, "Its picks and prospects will be removed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteClass.mutate(draftClass.id, { onError: showSaveError }) },
    ]);
  };

  const sheetActions = (): SheetActionItem[] => {
    if (!sheet || !selected) {
      return [];
    }
    if (sheet.kind === "class") {
      return [
        { label: "Rename", onPress: () => { setSheet(null); setForm({ kind: "class", mode: "rename" }); } },
        { label: "Delete class", destructive: true, onPress: () => confirmDeleteClass(selected) },
      ];
    }
    if (sheet.kind === "prospect") {
      const { prospect } = sheet;
      const missing = canJoinTeam(prospect) ? undefined : "Add position and overall first";
      return [
        { label: "Edit details", onPress: () => { setSheet(null); setForm({ kind: "prospect", prospect }); } },
        { label: "Add to NHL", disabledReason: missing, onPress: () => confirmSign(prospect, "NHL") },
        { label: "Add to AHL", disabledReason: missing, onPress: () => confirmSign(prospect, "AHL") },
        { label: "Delete", destructive: true, onPress: () => confirmDeleteProspect(prospect) },
      ];
    }
    const { pick } = sheet;
    const prospect = prospectFor(pick);
    return [
      prospect
        ? { label: `Edit ${prospect.name}`, onPress: () => { setSheet(null); setForm({ kind: "prospect", prospect }); } }
        : {
            label: "Add prospect",
            onPress: () => { setSheet(null); setForm({ kind: "prospect", prospect: null, pickId: pick.id }); },
          },
      { label: "Edit pick", onPress: () => { setSheet(null); setForm({ kind: "pick", pick }); } },
      {
        label: "Delete pick",
        destructive: true,
        onPress: () => { setSheet(null); deletePick.mutate(pick.id, { onError: showSaveError }); },
      },
    ];
  };

  const sheetTitle = () => {
    if (sheet?.kind === "pick") {
      const { round, pick } = toRoundPick(sheet.pick.overallPick, franchise.leagueSize);
      return `#${sheet.pick.overallPick} · Round ${round}, Pick ${pick}`;
    }
    if (sheet?.kind === "prospect") {
      return sheet.prospect.name;
    }
    return selected?.label ?? "";
  };

  return (
    <>
      <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={CONTENT}>
        <SegmentedControl
          options={LEAGUE_OPTIONS}
          value={franchise.leagueSize === 33 ? "33" : "32"}
          onChange={(value) => setLeagueSize.mutate(value === "33" ? 33 : 32, { onError: showSaveError })}
        />

        <DraftCalculator
          leagueSize={franchise.leagueSize}
          addTarget={
            selected
              ? {
                  label: selected.label,
                  picks: pickNumbers,
                  saving: addPick.isPending,
                  onAdd: (overall) =>
                    addPick.mutate(
                      { classId: selected.id, input: { overallPick: overall, note: null } },
                      { onError: showSaveError },
                    ),
                }
              : null
          }
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={CHIP_ROW}>
          {classes.map((draftClass) => {
            const isSelected = draftClass.id === selected?.id;
            return (
              <Pressable
                key={draftClass.id}
                onPress={() => setSelectedId(draftClass.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                className={`min-h-12 items-center justify-center rounded-full border px-5 ${
                  isSelected ? "border-blue-600 bg-blue-600" : "border-gray-300 bg-white active:bg-gray-100"
                }`}
              >
                <Text className={`text-base ${isSelected ? "font-semibold text-white" : "text-gray-700"}`}>
                  {draftClass.label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setForm({ kind: "class", mode: "add" })}
            accessibilityRole="button"
            className="min-h-12 items-center justify-center rounded-full border border-dashed border-blue-400 px-5 active:bg-blue-50"
          >
            <Text className="text-base font-medium text-blue-600">+ New class</Text>
          </Pressable>
        </ScrollView>

        {selected ? (
          <View style={SECTION}>
            <Pressable
              onPress={() => setSheet({ kind: "class" })}
              accessibilityRole="button"
              accessibilityHint="Rename or delete this class"
              className="min-h-12 flex-row items-center justify-center gap-2 rounded-lg active:bg-gray-100"
            >
              <Text className="text-xl font-semibold">{selected.label}</Text>
              <Text className="text-base text-blue-600">Edit</Text>
            </Pressable>

            <Text className="text-xs font-bold uppercase tracking-wide text-gray-500">Picks</Text>
            {selected.picks.length === 0 ? (
              <Text className="py-2 text-center text-base text-gray-500">No picks in this class yet.</Text>
            ) : (
              selected.picks.map((pick) => (
                <PickRow
                  key={pick.id}
                  pick={pick}
                  leagueSize={franchise.leagueSize}
                  prospectName={prospectFor(pick)?.name ?? null}
                  onPress={() => setSheet({ kind: "pick", pick })}
                />
              ))
            )}
            <Pressable
              onPress={() => setForm({ kind: "pick", pick: null })}
              accessibilityRole="button"
              className="min-h-12 items-center justify-center rounded-xl border border-dashed border-blue-400 active:bg-blue-50"
            >
              <Text className="text-base font-medium text-blue-600">+ Add pick</Text>
            </Pressable>

            <Text className="mt-4 text-xs font-bold uppercase tracking-wide text-gray-500">Prospects</Text>
            {selected.prospects.length === 0 ? (
              <Text className="py-2 text-center text-base text-gray-500">No prospects in this class yet.</Text>
            ) : (
              selected.prospects.map((prospect) => (
                <ProspectRow
                  key={prospect.id}
                  prospect={prospect}
                  pick={pickFor(prospect)}
                  leagueSize={franchise.leagueSize}
                  onPress={() => setSheet({ kind: "prospect", prospect })}
                />
              ))
            )}
            <Pressable
              onPress={() => setForm({ kind: "prospect", prospect: null })}
              accessibilityRole="button"
              className="min-h-12 items-center justify-center rounded-xl border border-dashed border-blue-400 active:bg-blue-50"
            >
              <Text className="text-base font-medium text-blue-600">+ Add prospect</Text>
            </Pressable>
          </View>
        ) : (
          <Text className="py-4 text-center text-base text-gray-500">No draft classes yet</Text>
        )}
      </ScrollView>

      <SlotSheet visible={sheet !== null} title={sheetTitle()} actions={sheetActions()} onClose={() => setSheet(null)} />

      <ClassForm
        visible={form?.kind === "class"}
        title={form?.kind === "class" && form.mode === "rename" ? "Rename class" : "New draft class"}
        initialLabel={form?.kind === "class" && form.mode === "rename" ? (selected?.label ?? "") : ""}
        saving={addClass.isPending || renameClass.isPending}
        onSubmit={submitClass}
        onCancel={closeForm}
      />

      <PickForm
        visible={form?.kind === "pick"}
        title={form?.kind === "pick" && form.pick ? "Edit pick" : "Add pick"}
        initial={form?.kind === "pick" && form.pick ? { overallPick: form.pick.overallPick, note: form.pick.note } : null}
        leagueSize={franchise.leagueSize}
        takenPicks={
          form?.kind === "pick" && form.pick ? pickNumbers.filter((n) => n !== form.pick?.overallPick) : pickNumbers
        }
        saving={addPick.isPending || updatePick.isPending}
        onSubmit={submitPick}
        onCancel={closeForm}
      />

      <ProspectForm
        visible={form?.kind === "prospect"}
        title={form?.kind === "prospect" && form.prospect ? "Edit prospect" : "Add prospect"}
        prospect={form?.kind === "prospect" ? form.prospect : null}
        initialPickId={form?.kind === "prospect" ? (form.pickId ?? null) : null}
        openPicks={openPicksFor(form?.kind === "prospect" ? form.prospect : null)}
        saving={addProspect.isPending || updateProspect.isPending}
        onSubmit={submitProspect}
        onCancel={closeForm}
      />
    </>
  );
}
