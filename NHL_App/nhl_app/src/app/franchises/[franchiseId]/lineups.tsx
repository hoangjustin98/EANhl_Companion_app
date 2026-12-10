import { useState } from "react";
import { Alert, ScrollView, View } from "react-native";

import { confirmDestructive, confirmNewSeason, confirmRemoveOverall, showSaveError } from "@/components/alerts";
import { Button } from "@/components/Button";
import { SectionHeader } from "@/components/Card";
import { LineCard, type LineCardSlot } from "@/components/lineups/LineCard";
import { PlayerForm } from "@/components/lineups/PlayerForm";
import { UnitCard } from "@/components/lineups/UnitCard";
import { PlayerDetails } from "@/components/PlayerDetails";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SlotSheet, type SheetActionItem, type SheetCandidate } from "@/components/SlotSheet";
import { StatusView } from "@/components/StatusView";
import { EditTheme } from "@/components/ThemeProvider";
import type { PlayerInput } from "@/db/players";
import type { LineupSlot, Player, Roster, UnitWithPlayers } from "@/db/types";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useStartNewSeason } from "@/hooks/useFranchiseMutations";
import { useOverallHistory } from "@/hooks/useOverallHistory";
import { useDeleteOverallEntry } from "@/hooks/useOverallHistoryMutations";
import {
  useAddPlayer,
  useMovePlayer,
  useTransferPlayer,
  useReleasePlayer,
  useUpdatePlayer,
} from "@/hooks/usePlayerMutations";
import { useRoster } from "@/hooks/useRoster";
import { useSpecialTeams } from "@/hooks/useSpecialTeams";
import { useClearUnitSpot, useSetUnitSpot } from "@/hooks/useSpecialTeamsMutations";
import { buildLineup, comparePositions, fitsSlot, formatPosition } from "@/lib/lineup";
import { isDressed, roleGroup, targetOf, type MoveTarget, type PositionGroup } from "@/lib/lineupMoves";
import { unitSpots } from "@/lib/specialTeams";

type LineupView = "lines" | "specialTeams";

const ROSTER_OPTIONS = [
  { value: "NHL", label: "NHL" },
  { value: "AHL", label: "AHL" },
] as const;

const VIEW_OPTIONS = [
  { value: "lines", label: "Lines" },
  { value: "specialTeams", label: "Special teams" },
] as const;

const GROUP_NAMES: Record<PositionGroup, string> = { F: "forwards", D: "defensemen", G: "goalies" };

// Plain styles: the contentContainerClassName spacing didn't show on the phone.
const LINES_CONTENT = { gap: 20, padding: 16, paddingTop: 8 } as const;
const SPECIAL_TEAMS_CONTENT = { gap: 12, padding: 16, paddingTop: 8 } as const;
// Wraps so Done, + Add player and Start new season still fit on a narrow phone.
const EDIT_CONTROLS = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 12 } as const;

const NEW_PLAYER: PlayerInput = {
  name: "",
  position: "C",
  secondaryPosition: null,
  overall: 0,
  age: null,
  potential: null,
  confidence: null,
};

/**
 * What was tapped. In the lineup: a slot, starter or backup (`target`), or a player on the
 * bench (`target` null). In special teams: one spot of a unit.
 */
type LineupSheet = { kind: "lineup"; title: string; group: PositionGroup; occupant: Player | null; target: MoveTarget | null };
type UnitSheet = { kind: "unit"; title: string; unit: UnitWithPlayers; spot: number; occupant: Player | null };
type SheetState = LineupSheet | UnitSheet;
type FormState = { mode: "add" } | { mode: "edit"; player: Player };

export default function LineupsScreen() {
  const franchiseId = useFranchiseIdParam();
  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <Lineups franchiseId={franchiseId} />;
}

function Lineups({ franchiseId }: { franchiseId: number }) {
  const [roster, setRoster] = useState<Roster>("NHL");
  const [view, setView] = useState<LineupView>("lines");
  const [editing, setEditing] = useState(false);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [viewing, setViewing] = useState<Player | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const players = useRoster(franchiseId, roster);
  const units = useSpecialTeams(franchiseId, roster);
  const addPlayer = useAddPlayer(franchiseId);
  const updatePlayer = useUpdatePlayer(franchiseId);
  const releasePlayer = useReleasePlayer(franchiseId);
  const movePlayer = useMovePlayer(franchiseId);
  const transferPlayer = useTransferPlayer(franchiseId);
  const setUnitSpot = useSetUnitSpot(franchiseId);
  const clearUnitSpot = useClearUnitSpot(franchiseId);
  const history = useOverallHistory(franchiseId, form?.mode === "edit" ? { playerId: form.player.id } : null);
  const deleteOverallEntry = useDeleteOverallEntry(franchiseId);
  const startNewSeason = useStartNewSeason(franchiseId);

  const query = view === "lines" ? players : units;
  const teamPlayers = players.data ?? [];

  const changeView = (next: LineupView) => {
    setView(next);
    setEditing(false);
  };

  const move = (playerId: number, target: MoveTarget) => {
    movePlayer.mutate({ players: teamPlayers, playerId, target }, { onError: showSaveError });
  };

  const pick = (candidate: Player) => {
    if (!sheet) return;
    setSheet(null);
    if (sheet.kind === "unit") {
      setUnitSpot.mutate({ unit: sheet.unit, spot: sheet.spot, playerId: candidate.id }, { onError: showSaveError });
    } else if (sheet.target) {
      move(candidate.id, sheet.target);
    } else if (sheet.occupant) {
      move(sheet.occupant.id, targetOf(candidate));
    }
  };

  const confirmTransfer = (player: Player) => {
    setSheet(null);
    const toRoster: Roster = player.roster === "NHL" ? "AHL" : "NHL";
    const transfer = () => transferPlayer.mutate({ player, toRoster }, { onError: showSaveError });
    const unitNames = (units.data ?? []).filter((u) => u.players.some((p) => p.id === player.id)).map((u) => u.name);
    if (unitNames.length === 0) {
      transfer();
      return;
    }
    const sendingDown = toRoster === "AHL";
    Alert.alert(
      sendingDown ? `Send ${player.name} down?` : `Call ${player.name} up?`,
      `They'll be removed from ${joinNames(unitNames)}.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: sendingDown ? "Send down" : "Call up", onPress: transfer },
      ],
    );
  };

  const confirmRelease = (player: Player) => {
    setSheet(null);
    confirmDestructive({
      title: `Release ${player.name}?`,
      message: "They'll be removed from the lineup and any special-teams units.",
      action: "Release",
      onConfirm: () => releasePlayer.mutate(player.id, { onError: showSaveError }),
    });
  };

  const submitForm = (input: PlayerInput) => {
    if (!form) return;
    const close = () => setForm(null);
    if (form.mode === "add") {
      addPlayer.mutate({ roster, input }, { onSuccess: close, onError: showSaveError });
    } else {
      updatePlayer.mutate({ player: form.player, input }, { onSuccess: close, onError: showSaveError });
    }
  };

  const sheetCandidates = sheet ? candidatesFor(sheet, teamPlayers) : [];

  const sheetActions = (): SheetActionItem[] => {
    const occupant = sheet?.occupant;
    if (!sheet || !occupant) return [];
    if (sheet.kind === "unit") {
      return [
        {
          label: "Remove from unit",
          destructive: true,
          onPress: () => {
            setSheet(null);
            clearUnitSpot.mutate({ unitId: sheet.unit.id, spot: sheet.spot }, { onError: showSaveError });
          },
        },
      ];
    }
    const actions: SheetActionItem[] = [
      {
        label: "Edit details",
        onPress: () => {
          setForm({ mode: "edit", player: occupant });
          setSheet(null);
        },
      },
    ];
    if (isDressed(occupant)) {
      actions.push({
        label: "Move to extras",
        onPress: () => {
          setSheet(null);
          move(occupant.id, { kind: "extras" });
        },
      });
    }
    actions.push({
      label: occupant.roster === "NHL" ? "Send down to AHL" : "Call up to NHL",
      onPress: () => confirmTransfer(occupant),
    });
    actions.push({ label: "Release", destructive: true, onPress: () => confirmRelease(occupant) });
    return actions;
  };

  return (
    <View className="flex-1 bg-bg">
      <View className="gap-2 p-4 pb-2">
        <SegmentedControl options={ROSTER_OPTIONS} value={roster} onChange={setRoster} />
        <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={changeView} />
        <View style={EDIT_CONTROLS}>
          <EditTheme active={editing}>
            <Button
              label={editing ? "Done" : "Edit"}
              variant={editing ? "primary" : "outline"}
              onPress={() => setEditing(!editing)}
            />
            {editing && view === "lines" ? (
              <Button label="+ Add player" variant="outline" onPress={() => setForm({ mode: "add" })} />
            ) : null}
          </EditTheme>
          <Button
            label="Start new season"
            variant="outline"
            onPress={() => confirmNewSeason(() => startNewSeason.mutate(undefined, { onError: showSaveError }))}
          />
        </View>
      </View>

      <EditTheme active={editing}>
        {query.isPending ? (
          <StatusView kind="loading" />
        ) : query.error ? (
          <StatusView kind="error" message="Couldn't load this lineup." detail={query.error.message} />
        ) : view === "lines" ? (
          <LinesView players={teamPlayers} editing={editing} onPressSpot={setSheet} onViewPlayer={setViewing} />
        ) : (
          <SpecialTeamsView
            units={units.data ?? []}
            editing={editing}
            onPressSpot={setSheet}
            onViewPlayer={setViewing}
          />
        )}
      </EditTheme>

      <SlotSheet
        visible={sheet !== null}
        title={sheet?.title ?? ""}
        occupant={sheet?.occupant ?? null}
        actions={sheetActions()}
        candidates={sheetCandidates}
        emptyCandidatesMessage={
          sheet?.kind === "unit" ? "No skaters on this team" : `No other ${GROUP_NAMES[sheet?.group ?? "F"]} on this team`
        }
        onPick={pick}
        onClose={() => setSheet(null)}
      />

      <SlotSheet
        visible={viewing !== null}
        title={viewing?.name ?? ""}
        actions={
          viewing
            ? [{ label: "Edit details", onPress: () => { setViewing(null); setForm({ mode: "edit", player: viewing }); } }]
            : []
        }
        onClose={() => setViewing(null)}
      >
        {viewing ? <PlayerDetails player={viewing} /> : null}
      </SlotSheet>

      <PlayerForm
        visible={form !== null}
        title={form?.mode === "edit" ? "Edit player" : `Add player to ${roster}`}
        initial={
          form?.mode === "edit"
            ? {
                name: form.player.name,
                position: form.player.position,
                secondaryPosition: form.player.secondaryPosition,
                overall: form.player.overall,
                age: form.player.age,
                potential: form.player.potential,
                confidence: form.player.confidence,
              }
            : NEW_PLAYER
        }
        saving={addPlayer.isPending || updatePlayer.isPending}
        history={history.data ?? []}
        onRemoveHistoryEntry={(entry) =>
          confirmRemoveOverall(entry, () => deleteOverallEntry.mutate(entry.id, { onError: showSaveError }))
        }
        onSubmit={submitForm}
        onCancel={() => setForm(null)}
      />
    </View>
  );
}

/** "PP1", "PP1 and 4M PP1", "PP1, PK2 and 4M PP1" */
function joinNames(names: string[]): string {
  return names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function candidatesFor(sheet: SheetState, teamPlayers: Player[]): SheetCandidate[] {
  if (sheet.kind === "unit") {
    const inUnit = new Set(sheet.unit.players.map((p) => p.id));
    return teamPlayers
      .filter((p) => roleGroup(p.role) !== "G" && p.id !== sheet.occupant?.id)
      // Lineup players first, then extras.
      .sort((a, b) => Number(isDressed(b)) - Number(isDressed(a)) || comparePositions(a, b))
      .map((p) => ({ player: p, where: inUnit.has(p.id) ? "In this unit" : whereLabel(p) }));
  }
  return teamPlayers
    .filter((p) => roleGroup(p.role) === sheet.group && p.id !== sheet.occupant?.id)
    // From the bench, only swapping with someone in the lineup changes anything.
    .filter((p) => sheet.target !== null || isDressed(p))
    .sort(comparePositions)
    .map((p) => ({ player: p, where: whereLabel(p) }));
}

function whereLabel(player: Player): string {
  if (player.line !== null && player.slot !== null) {
    return `${player.role === "defense" ? "Pair" : "Line"} ${player.line} ${player.slot}`;
  }
  if (player.role === "starter") return "Starter";
  if (player.role === "backup") return "Backup";
  return "Extra";
}

function slot(label: string, player: Player | null): LineCardSlot {
  return { label, player, showPosition: player !== null && !fitsSlot(player, label) };
}

type LinesViewProps = {
  players: Player[];
  editing: boolean;
  onPressSpot: (sheet: SheetState) => void;
  onViewPlayer: (player: Player | null) => void;
};

function LinesView({ players, editing, onPressSpot, onViewPlayer }: LinesViewProps) {
  const lineup = buildLineup(players);
  const goalieSpots: { label: string; player: Player | null; target: MoveTarget }[] = [
    { label: "Starter", player: lineup.starter, target: { kind: "starter" } },
    { label: "Backup", player: lineup.backup, target: { kind: "backup" } },
  ];

  const slotSheet = (title: string, group: PositionGroup, line: number, s: LineupSlot, occupant: Player | null) =>
    onPressSpot({
      kind: "lineup",
      title: `${title} ${s} · ${occupant?.name ?? "Empty"}`,
      group,
      occupant,
      target: { kind: "slot", line, slot: s },
    });

  const benchSheet = (player: Player) =>
    onPressSpot({
      kind: "lineup",
      title: `${whereLabel(player)} · ${player.name}`,
      group: roleGroup(player.role),
      occupant: player,
      target: null,
    });

  const extrasPress = (player: Player) => (editing ? benchSheet(player) : onViewPlayer(player));

  return (
    <ScrollView contentContainerStyle={LINES_CONTENT}>
      <SectionHeader title="Forwards" />
      {lineup.forwardLines.map((l) => {
        const slots: [LineupSlot, Player | null][] = [["LW", l.LW], ["C", l.C], ["RW", l.RW]];
        return (
          <LineCard
            key={l.line}
            title={`Line ${l.line}`}
            slots={slots.map(([s, p]) => slot(s, p))}
            editing={editing}
            onPressSlot={(i) =>
              editing ? slotSheet(`Line ${l.line}`, "F", l.line, slots[i][0], slots[i][1]) : onViewPlayer(slots[i][1])
            }
          />
        );
      })}

      <ExtrasCard players={lineup.extraForwards} editing={editing} onPress={extrasPress} />

      <SectionHeader title="Defense" />
      {lineup.defensePairs.map((p) => {
        const slots: [LineupSlot, Player | null][] = [["LD", p.LD], ["RD", p.RD]];
        return (
          <LineCard
            key={p.line}
            title={`Pair ${p.line}`}
            slots={slots.map(([s, pl]) => slot(s, pl))}
            editing={editing}
            onPressSlot={(i) =>
              editing ? slotSheet(`Pair ${p.line}`, "D", p.line, slots[i][0], slots[i][1]) : onViewPlayer(slots[i][1])
            }
          />
        );
      })}

      <ExtrasCard players={lineup.extraDefense} editing={editing} onPress={extrasPress} />

      <SectionHeader title="Goalies" />
      <LineCard
        title="Starter and backup"
        slots={goalieSpots.map(({ label, player }) => ({ label, player }))}
        editing={editing}
        onPressSlot={(i) => {
          const { label, player, target } = goalieSpots[i];
          if (!editing) {
            onViewPlayer(player);
            return;
          }
          onPressSpot({
            kind: "lineup",
            title: `${label} · ${player?.name ?? "Empty"}`,
            group: "G",
            occupant: player,
            target,
          });
        }}
      />
      <ExtrasCard players={lineup.extraGoalies} editing={editing} onPress={extrasPress} />
    </ScrollView>
  );
}

type ExtrasCardProps = { players: Player[]; editing: boolean; onPress: (player: Player) => void };

function ExtrasCard({ players, editing, onPress }: ExtrasCardProps) {
  if (players.length === 0) return null;
  return (
    <LineCard
      title="Extras"
      slots={players.map((p) => ({ label: formatPosition(p), player: p }))}
      editing={editing}
      onPressSlot={(i) => onPress(players[i])}
    />
  );
}

type SpecialTeamsViewProps = {
  units: UnitWithPlayers[];
  editing: boolean;
  onPressSpot: (sheet: SheetState) => void;
  onViewPlayer: (player: Player | null) => void;
};

function SpecialTeamsView({ units, editing, onPressSpot, onViewPlayer }: SpecialTeamsViewProps) {
  const powerPlay = units.filter((u) => u.kind === "PP");
  const penaltyKill = units.filter((u) => u.kind === "PK");

  const spotSheet = (unit: UnitWithPlayers) => (spot: number) => {
    const occupant = unitSpots(unit)[spot];
    if (!editing) {
      onViewPlayer(occupant);
      return;
    }
    onPressSpot({
      kind: "unit",
      title: `${unit.name} · Spot ${spot + 1} · ${occupant?.name ?? "Empty"}`,
      unit,
      spot,
      occupant,
    });
  };

  return (
    <ScrollView contentContainerStyle={SPECIAL_TEAMS_CONTENT}>
      {powerPlay.length > 0 ? <SectionHeader title="Power Play" /> : null}
      {powerPlay.map((unit) => (
        <UnitCard key={unit.id} unit={unit} editing={editing} onPressSpot={spotSheet(unit)} />
      ))}
      {penaltyKill.length > 0 ? <SectionHeader title="Penalty Kill" /> : null}
      {penaltyKill.map((unit) => (
        <UnitCard key={unit.id} unit={unit} editing={editing} onPressSpot={spotSheet(unit)} />
      ))}
    </ScrollView>
  );
}