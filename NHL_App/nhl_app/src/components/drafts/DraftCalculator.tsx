import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { INPUT, INPUT_FOCUSED, PLACEHOLDER_COLOR } from "@/components/formStyles";
import type { LeagueSize } from "@/db/types";
import { DRAFT_ROUNDS, maxPick, toOverall, toRoundPick } from "@/lib/draft";

type Field = "overall" | "round" | "pick";

const CARD = { alignItems: "center", gap: 16, paddingHorizontal: 20, paddingVertical: 16 } as const;
const ROW = { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 12 } as const;
const COLUMN = { alignItems: "center", gap: 6 } as const;
const NUMBER_INPUT = { width: 84 } as const;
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
  const [focused, setFocused] = useState<Field | null>(null);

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

  const input = (field: Field, label: string, value: string, onChange: (text: string) => void, placeholder: string) => (
    <TextInput
      value={value}
      onChangeText={onChange}
      keyboardType="number-pad"
      maxLength={3}
      textAlign="center"
      placeholder={placeholder}
      placeholderTextColor={PLACEHOLDER_COLOR}
      onFocus={() => setFocused(field)}
      onBlur={() => setFocused(null)}
      accessibilityLabel={label}
      style={[INPUT, NUMBER_INPUT, focused === field && INPUT_FOCUSED]}
    />
  );

  return (
    <View style={CARD} className="rounded-xl border border-gray-200 bg-white">
      <Text className="text-center text-lg font-semibold">Pick calculator</Text>
      <View style={ROW}>
        <View style={COLUMN}>
          <Text className="text-sm font-medium text-gray-600">Overall</Text>
          {input("overall", "Overall pick", overallShown, changeOverall, "#")}
        </View>
        <View style={EQUALS}>
          <Text className="text-2xl text-gray-400">=</Text>
        </View>
        <View style={COLUMN}>
          <Text className="text-sm font-medium text-gray-600">Round</Text>
          {input("round", "Round", roundShown, (text) => changeRoundPick(text, pickShown), `1–${DRAFT_ROUNDS}`)}
        </View>
        <View style={COLUMN}>
          <Text className="text-sm font-medium text-gray-600">Pick</Text>
          {input("pick", "Pick in round", pickShown, (text) => changeRoundPick(roundShown, text), `1–${leagueSize}`)}
        </View>
      </View>
      {hint ? <Text className="text-center text-sm text-red-600">{hint}</Text> : null}
      {addTarget && result !== null ? (
        addTarget.picks.includes(result) ? (
          <Text className="text-center text-base text-gray-500">
            #{result} is already in {addTarget.label}
          </Text>
        ) : (
          <Pressable
            onPress={() => addTarget.onAdd(result)}
            disabled={addTarget.saving}
            accessibilityRole="button"
            className="min-h-12 items-center justify-center rounded-lg border border-blue-600 px-6 active:bg-blue-50"
          >
            <Text className="text-base font-semibold text-blue-600">
              Add #{result} to {addTarget.label}
            </Text>
          </Pressable>
        )
      ) : null}
    </View>
  );
}
