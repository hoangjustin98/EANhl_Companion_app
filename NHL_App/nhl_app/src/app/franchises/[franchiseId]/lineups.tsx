import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { LineCard, type LineCardSlot } from "@/components/lineups/LineCard";
import { UnitCard } from "@/components/lineups/UnitCard";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusView } from "@/components/StatusView";
import type { Player, Roster, UnitWithPlayers } from "@/db/types";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useRoster } from "@/hooks/useRoster";
import { useSpecialTeams } from "@/hooks/useSpecialTeams";
import { buildLineup, fitsSlot } from "@/lib/lineup";

type LineupView = "lines" | "specialTeams";

const ROSTER_OPTIONS = [
  { value: "NHL", label: "NHL" },
  { value: "AHL", label: "AHL" },
] as const;

const VIEW_OPTIONS = [
  { value: "lines", label: "Lines" },
  { value: "specialTeams", label: "Special teams" },
] as const;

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
  const players = useRoster(franchiseId, roster);
  const units = useSpecialTeams(franchiseId, roster);
  const query = view === "lines" ? players : units;

  return (
    <View className="flex-1 bg-gray-50">
      <View className="gap-2 p-4 pb-2">
        <SegmentedControl options={ROSTER_OPTIONS} value={roster} onChange={setRoster} />
        <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} />
      </View>
      {query.isPending ? (
        <StatusView kind="loading" />
      ) : query.error ? (
        <StatusView kind="error" message="Couldn't load this lineup." detail={query.error.message} />
      ) : view === "lines" ? (
        players.data && players.data.length > 0 ? (
          <LinesView players={players.data} />
        ) : (
          <StatusView kind="empty" message={`No players on the ${roster} team yet`} />
        )
      ) : units.data && units.data.length > 0 ? (
        <SpecialTeamsView units={units.data} />
      ) : (
        <StatusView kind="empty" message={`No special teams set for the ${roster} team`} />
      )}
    </View>
  );
}

function slot(label: string, player: Player | null): LineCardSlot {
  return { label, player, showPosition: player !== null && !fitsSlot(player, label) };
}

function LinesView({ players }: { players: Player[] }) {
  const lineup = buildLineup(players);
  const extras = [...lineup.extraForwards, ...lineup.extraDefense];

  return (
    <ScrollView contentContainerClassName="gap-3 p-4 pt-2">
      <SectionHeader title="Forwards" />
      {lineup.forwardLines.map((l) => (
        <LineCard
          key={l.line}
          title={`Line ${l.line}`}
          slots={[slot("LW", l.LW), slot("C", l.C), slot("RW", l.RW)]}
        />
      ))}

      <SectionHeader title="Defense" />
      {lineup.defensePairs.map((p) => (
        <LineCard key={p.line} title={`Pair ${p.line}`} slots={[slot("LD", p.LD), slot("RD", p.RD)]} />
      ))}

      {extras.length > 0 ? (
        <LineCard title="Extras" slots={extras.map((p) => ({ label: p.position, player: p }))} />
      ) : null}

      <LineCard
        title="Goalies"
        slots={[
          { label: "Starter", player: lineup.starter },
          ...lineup.backups.map((p) => ({ label: "Backup", player: p })),
        ]}
      />
    </ScrollView>
  );
}

function SpecialTeamsView({ units }: { units: UnitWithPlayers[] }) {
  const powerPlay = units.filter((u) => u.kind === "PP");
  const penaltyKill = units.filter((u) => u.kind === "PK");

  return (
    <ScrollView contentContainerClassName="gap-3 p-4 pt-2">
      {powerPlay.length > 0 ? <SectionHeader title="Power play" /> : null}
      {powerPlay.map((unit) => (
        <UnitCard key={unit.id} unit={unit} />
      ))}
      {penaltyKill.length > 0 ? <SectionHeader title="Penalty kill" /> : null}
      {penaltyKill.map((unit) => (
        <UnitCard key={unit.id} unit={unit} />
      ))}
    </ScrollView>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text className="mt-2 text-xs font-bold uppercase tracking-wide text-gray-500">{title}</Text>;
}
