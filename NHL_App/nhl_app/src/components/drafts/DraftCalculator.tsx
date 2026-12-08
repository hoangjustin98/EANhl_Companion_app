import { useState } from "react";
import { Text, View } from "react-native";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { FormInput } from "@/components/FormInput";
import { INPUT } from "@/components/formStyles";
import type { LeagueSize } from "@/db/types";
import { DRAFT_ROUNDS, maxPick, toOverall, toRoundPick } from "@/lib/draft";

const CARD = { alignItems: "center", gap: 16, paddingHorizontal: 20, paddingVertical: 16 } as const;
const ROW = { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 12 } as const;
const COLUMN = { alignItems: "center", gap: 6 } as const;
// Same height as the inputs so the = sits level with their middle.
const EQUALS = { height: INPUT.minHeight, justifyContent: "center" } as const;

function parseWhole(text: string, min: number, max: number): number | null {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max ? value : null;
}

/**
 * Converts an overall pick to its round and pick in round, and back. Only the side last typed
 * in is kept; the other side is worked out from it, so a league size change recalculates it.
 */
type DraftCalculatorProps = {
  leagueSize: LeagueSize;
  /** The class a calculated pick can be added to; no add button without one. */
  addTarget: { label: string; picks: number[]; saving: boolean; onAdd: (overall: number) => void } | null;
};

export function DraftCalculator({ leagueSize, addTarget }: DraftCalculatorProps) {
  const [typed, setTyped] = useState<"overall" | "roundPick">("overall");
  const [overallText, setOverallText] = useState("");
  const [roundText, setRoundText] = useState("");
  const [pickText, setPickText] = useState("");

  const max = maxPick(leagueSize);
  let overallShown = overallText;
  let roundShown = roundText;
  let pickShown = pickText;
  let hint: string | null = null;
  let result: number | null = null;

  if (typed === "overall") {
    const overall = parseWhole(overallText, 1, max);
    result = overall;
    if (overall !== null) {
      const result = toRoundPick(overall, leagueSize);
      roundShown = String(result.round);
      pickShown = String(result.pick);
    } else {
      roundShown = "";
      pickShown = "";
      if (overallText.trim() !== "") {
        hint = `Overall picks run from 1 to ${max}.`;
      }
    }
  } else {
    const round = parseWhole(roundText, 1, DRAFT_ROUNDS);
    const pick = parseWhole(pickText, 1, leagueSize);
    result = round !== null && pick !== null ? toOverall(round, pick, leagueSize) : null;
    overallShown = result === null ? "" : String(result);
    if ((roundText.trim() !== "" && round === null) || (pickText.trim() !== "" && pick === null)) {
      hint = `Rounds run from 1 to ${DRAFT_ROUNDS}, picks from 1 to ${leagueSize}.`;
    }
  }

  const changeOverall = (text: string) => {
    setTyped("overall");
    setOverallText(text);
  };

  const changeRoundPick = (round: string, pick: string) => {
    setTyped("roundPick");
    setRoundText(round);
    setPickText(pick);
  };

  const input = (label: string, value: string, onChange: (text: string) => void, placeholder: string) => (
    <FormInput
      value={value}
      onChangeText={onChange}
      keyboardType="number-pad"
      maxLength={3}
      placeholder={placeholder}
      accessibilityLabel={label}
      width={84}
    />
  );

  return (
    <Card>
      <View style={CARD}>
        <Text className="text-center text-lg font-bold text-fg">Pick calculator</Text>
        <View style={ROW}>
          <View style={COLUMN}>
            <Text className="text-sm font-semibold text-muted">Overall</Text>
            {input("Overall pick", overallShown, changeOverall, "#")}
          </View>
          <View style={EQUALS}>
            <Text className="text-2xl text-faint">=</Text>
          </View>
          <View style={COLUMN}>
            <Text className="text-sm font-semibold text-muted">Round</Text>
            {input("Round", roundShown, (text) => changeRoundPick(text, pickShown), `1–${DRAFT_ROUNDS}`)}
          </View>
          <View style={COLUMN}>
            <Text className="text-sm font-semibold text-muted">Pick</Text>
            {input("Pick in round", pickShown, (text) => changeRoundPick(roundShown, text), `1–${leagueSize}`)}
          </View>
        </View>
        {hint ? <Text className="text-center text-sm text-danger">{hint}</Text> : null}
        {addTarget && result !== null ? (
          addTarget.picks.includes(result) ? (
            <Text className="text-center text-base text-muted">
              #{result} is already in {addTarget.label}
            </Text>
          ) : (
            <Button
              label={`Add #${result} to ${addTarget.label}`}
              variant="outline"
              onPress={() => addTarget.onAdd(result)}
              disabled={addTarget.saving}
            />
          )
        ) : null}
      </View>
    </Card>
  );
}
