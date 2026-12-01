import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { StatusView } from "@/components/StatusView";
import type { Roster } from "@/db/types";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useRosterCounts } from "@/hooks/useRosterCounts";

const ROSTERS: Roster[] = ["NHL", "AHL"];

export default function LineupsScreen() {
  const franchiseId = useFranchiseIdParam();
  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <Lineups franchiseId={franchiseId} />;
}

function Lineups({ franchiseId }: { franchiseId: number }) {
  const [roster, setRoster] = useState<Roster>("NHL");
  const { data: counts, isPending, error } = useRosterCounts(franchiseId);

  return (
    <View className="flex-1 bg-white">
      <View className="m-4 flex-row rounded-lg bg-gray-100 p-1">
        {ROSTERS.map((option) => (
          <Pressable
            key={option}
            onPress={() => setRoster(option)}
            className={`flex-1 items-center rounded-md py-2 ${option === roster ? "bg-white" : ""}`}
          >
            <Text className={option === roster ? "font-semibold" : "text-gray-500"}>{option}</Text>
          </Pressable>
        ))}
      </View>
      {isPending ? (
        <StatusView kind="loading" />
      ) : error ? (
        <StatusView kind="error" message="Couldn't load this franchise." detail={error.message} />
      ) : (
        <View className="flex-1 items-center justify-center gap-2 p-6">
          <Text className="text-lg font-semibold">
            {counts[roster]} {counts[roster] === 1 ? "player" : "players"}
          </Text>
          <Text className="text-gray-500">Line editing is coming soon.</Text>
        </View>
      )}
    </View>
  );
}
