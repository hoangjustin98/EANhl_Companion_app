import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import {
  confirmDestructive,
  confirmNewSeasonBeforeClass,
  confirmRemoveOverall,
  showSaveError,
} from "@/components/alerts";
import { Button } from "@/components/Button";
import { SectionHeader } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { ClassForm } from "@/components/drafts/ClassForm";
import { DraftCalculator } from "@/components/drafts/DraftCalculator";
import { PickForm } from "@/components/drafts/PickForm";
import { PickRow } from "@/components/drafts/PickRow";
import { ProspectForm } from "@/components/drafts/ProspectForm";
import { ProspectRow } from "@/components/drafts/ProspectRow";
import { PlayerDetails } from "@/components/PlayerDetails";
import { SlotSheet, type SheetActionItem } from "@/components/SlotSheet";
import { StatusView } from "@/components/StatusView";
import { useTheme } from "@/components/ThemeProvider";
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
  useSignProspect,
  useUpdatePick,
  useUpdateProspect,
} from "@/hooks/useDraftMutations";
import { useFranchise } from "@/hooks/useFranchise";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useStartNewSeason } from "@/hooks/useFranchiseMutations";
import { useOverallHistory } from "@/hooks/useOverallHistory";
import { useDeleteOverallEntry } from "@/hooks/useOverallHistoryMutations";
import { canJoinTeam, toRoundPick } from "@/lib/draft";
import { comparePositions } from "@/lib/lineup";

// Plain styles: the contentContainerClassName spacing didn't show on the phone.
const CONTENT = { gap: 20, padding: 16, paddingTop: 8 } as const;
const CHIP_ROW = { gap: 10, paddingVertical: 2 } as const;
const SECTION = { gap: 10 } as const;
const CLASS_TITLE = { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 } as const;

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
  const { colors } = useTheme();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const startNewSeason = useStartNewSeason(franchise.id);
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
  const editedProspect = form?.kind === "prospect" ? form.prospect : null;
  const history = useOverallHistory(franchise.id, editedProspect ? { prospectId: editedProspect.id } : null);
  const deleteOverallEntry = useDeleteOverallEntry(franchise.id);

  // Falls back to the first class when nothing is chosen yet or the chosen one was deleted.
  const selected = classes.find((c) => c.id === selectedId) ?? classes[0] ?? null;
  const pickNumbers = selected ? selected.picks.map((p) => p.overallPick) : [];
  const allProspects = classes.flatMap((c) => c.prospects).sort(comparePositions);

  const prospectFor = (pick: DraftPick) =>
    selected?.prospects.find((prospect) => prospect.draftPickId === pick.id) ?? null;

  const closeForm = () => setForm(null);

  const chooseClass = (classId: number) => {
    setSelectedId(classId);
    setShowAll(false);
  };

  const newClass = () => {
    const openForm = () => setForm({ kind: "class", mode: "add" });
    if (classes.length === 0) {
      openForm();
      return;
    }
    confirmNewSeasonBeforeClass(
      () => startNewSeason.mutate(undefined, { onSuccess: openForm, onError: showSaveError }),
      openForm,
    );
  };

  const submitClass = (label: string) => {
    if (form?.kind !== "class") {
      return;
    }
    if (form.mode === "add") {
      addClass.mutate(label, { onSuccess: (id) => { chooseClass(id); closeForm(); }, onError: showSaveError });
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

  // A prospect's own class, which may not be the chosen one in the All prospects list; new prospects join the chosen class.
  const classOf = (prospect: Prospect | null) =>
    prospect ? (classes.find((c) => c.id === prospect.draftClassId) ?? null) : selected;

  const pickFor = (prospect: Prospect) =>
    classOf(prospect)?.picks.find((pick) => pick.id === prospect.draftPickId) ?? null;

  // Picks no other prospect holds, plus the edited prospect's own pick.
  const openPicksFor = (prospect: Prospect | null) => {
    const draftClass = classOf(prospect);
    return draftClass
      ? draftClass.picks.filter(
          (pick) => pick.id === prospect?.draftPickId || !draftClass.prospects.some((p) => p.draftPickId === pick.id),
        )
      : [];
  };

  const submitProspect = (input: ProspectInput) => {
    if (form?.kind !== "prospect") {
      return;
    }
    if (form.prospect) {
      updateProspect.mutate({ prospectId: form.prospect.id, input }, { onSuccess: closeForm, onError: showSaveError });
    } else if (selected) {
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
    confirmDestructive({
      title: `Delete ${prospect.name}?`,
      action: "Delete",
      onConfirm: () => deleteProspect.mutate(prospect.id, { onError: showSaveError }),
    });
  };

  const confirmDeleteClass = (draftClass: DraftClassWithItems) => {
    setSheet(null);
    confirmDestructive({
      title: `Delete ${draftClass.label}?`,
      message: "Its picks and prospects will be removed.",
      action: "Delete",
      onConfirm: () => deleteClass.mutate(draftClass.id, { onError: showSaveError }),
    });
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
      <ScrollView className="flex-1 bg-bg" contentContainerStyle={CONTENT}>
        <DraftCalculator
          leagueSize={franchise.leagueSize}
          addTarget={
            selected && !showAll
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

        <Button label="+ New class" variant="dashed" block onPress={newClass} />
        {classes.length > 0 ? <Chip label="All prospects" selected={showAll} onPress={() => setShowAll(true)} /> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={CHIP_ROW}>
          {classes.map((draftClass) => (
            <Chip
              key={draftClass.id}
              label={draftClass.label}
              selected={!showAll && draftClass.id === selected?.id}
              onPress={() => chooseClass(draftClass.id)}
            />
          ))}
        </ScrollView>

        {selected && showAll ? (
          <View style={SECTION}>
            <SectionHeader title="All prospects" />
            {allProspects.length === 0 ? (
              <Text className="py-2 text-center text-base text-muted">No prospects yet</Text>
            ) : (
              allProspects.map((prospect) => (
                <ProspectRow
                  key={prospect.id}
                  prospect={prospect}
                  pick={pickFor(prospect)}
                  leagueSize={franchise.leagueSize}
                  classLabel={classOf(prospect)?.label}
                  onPress={() => setSheet({ kind: "prospect", prospect })}
                />
              ))
            )}
          </View>
        ) : selected ? (
          <View style={SECTION}>
            <Pressable
              onPress={() => setSheet({ kind: "class" })}
              accessibilityRole="button"
              accessibilityHint="Rename or delete this class"
              style={CLASS_TITLE}
              className="active:opacity-60"
            >
              <Text className="text-2xl font-extrabold text-fg">{selected.label}</Text>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.accent }}>Edit</Text>
            </Pressable>

            <SectionHeader title="Picks" />
            {selected.picks.length === 0 ? (
              <Text className="py-2 text-center text-base text-muted">No picks in this class yet.</Text>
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
            <Button label="+ Add pick" variant="dashed" block onPress={() => setForm({ kind: "pick", pick: null })} />

            <SectionHeader title="Prospects" />
            {selected.prospects.length === 0 ? (
              <Text className="py-2 text-center text-base text-muted">No prospects in this class yet.</Text>
            ) : (
              [...selected.prospects].sort(comparePositions).map((prospect) => (
                <ProspectRow
                  key={prospect.id}
                  prospect={prospect}
                  pick={pickFor(prospect)}
                  leagueSize={franchise.leagueSize}
                  onPress={() => setSheet({ kind: "prospect", prospect })}
                />
              ))
            )}
            <Button
              label="+ Add prospect"
              variant="dashed"
              block
              onPress={() => setForm({ kind: "prospect", prospect: null })}
            />
          </View>
        ) : (
          <Text className="py-4 text-center text-base text-muted">No draft classes yet</Text>
        )}
      </ScrollView>

      <SlotSheet visible={sheet !== null} title={sheetTitle()} actions={sheetActions()} onClose={() => setSheet(null)}>
        {showAll && sheet?.kind === "prospect" ? <PlayerDetails player={sheet.prospect} /> : null}
      </SlotSheet>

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
        history={history.data ?? []}
        onRemoveHistoryEntry={(entry) =>
          confirmRemoveOverall(entry, () => deleteOverallEntry.mutate(entry.id, { onError: showSaveError }))
        }
        onSubmit={submitProspect}
        onCancel={closeForm}
      />
    </>
  );
}
