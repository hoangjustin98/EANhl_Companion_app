import { Text, View } from "react-native";

import { OverallChange } from "@/components/OverallChange";
import type { Prospect } from "@/db/types";
import { formatPosition } from "@/lib/lineup";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const ROW = { flexDirection: "row", gap: 16 } as const;
const HALF = { flex: 1, alignItems: "center", gap: 2 } as const;
const VALUE = { flexDirection: "row", alignItems: "baseline", gap: 4 } as const;
const NOT_SET = "Not set";

/** A player's or prospect's details; prospects may have any of them missing. */
type Details = Pick<
  Prospect,
  "position" | "secondaryPosition" | "overall" | "previousOverall" | "age" | "potential" | "confidence"
>;

/** Details at a glance, shown in a sheet when tapping a player or prospect. */
export function PlayerDetails({ player }: { player: Details }) {
  const potential = player.potential
    ? player.confidence
      ? `${player.potential} (${player.confidence})`
      : player.potential
    : NOT_SET;
  return (
    <View style={{ gap: 16, paddingVertical: 8 }}>
      <Detail
        label="Position"
        value={player.position ? formatPosition({ position: player.position, secondaryPosition: player.secondaryPosition }) : NOT_SET}
      />
      <View style={ROW}>
        <View style={HALF}>
          <Text className="text-sm font-semibold text-muted">Overall</Text>
          <View style={VALUE}>
            <Text className="text-2xl font-extrabold text-fg">{player.overall ?? NOT_SET}</Text>
            {player.overall !== null ? (
              <OverallChange current={player.overall} previous={player.previousOverall} />
            ) : null}
          </View>
        </View>
        <View style={HALF}>
          <Text className="text-sm font-semibold text-muted">Age</Text>
          <Text className="text-2xl font-extrabold text-fg">{player.age ?? NOT_SET}</Text>
        </View>
      </View>
      <Detail label="Potential" value={potential} />
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: "center", gap: 2 }}>
      <Text className="text-sm font-semibold text-muted">{label}</Text>
      <Text className="text-lg font-bold text-fg">{value}</Text>
    </View>
  );
}
