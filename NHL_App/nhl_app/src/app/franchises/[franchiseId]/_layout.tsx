import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, Tabs } from "expo-router";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";

import { StatusView } from "@/components/StatusView";
import { useFranchise } from "@/hooks/useFranchise";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";

function TabIcon(props: {
  name: ComponentProps<typeof Ionicons>["name"];
  color: ColorValue;
  size: number;
}) {
  const color = typeof props.color === "string" ? props.color : undefined;
  return <Ionicons name={props.name} color={color} size={props.size} />;
}

export default function FranchiseLayout() {
  const franchiseId = useFranchiseIdParam();

  if (franchiseId === null) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }
  return <FranchiseTabs franchiseId={franchiseId} />;
}

function FranchiseTabs({ franchiseId }: { franchiseId: number }) {
  const { data: franchise, isPending, error } = useFranchise(franchiseId);

  if (isPending) {
    return <StatusView kind="loading" />;
  }
  if (error) {
    return <StatusView kind="error" message="Couldn't load this franchise." detail={error.message} />;
  }
  if (!franchise) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }

  return (
    <>
      <Stack.Screen options={{ title: franchise.name }} />
      <Tabs screenOptions={{ headerShown: false }}>
        <Tabs.Screen
          name="lineups"
          options={{
            title: "Lineups",
            tabBarIcon: ({ color, size }) => <TabIcon name="people" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="drafts"
          options={{
            title: "Drafts",
            tabBarIcon: ({ color, size }) => <TabIcon name="list" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="scouting"
          options={{
            title: "Scouting",
            tabBarIcon: ({ color, size }) => <TabIcon name="search" color={color} size={size} />,
          }}
        />
      </Tabs>
    </>
  );
}
