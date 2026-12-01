import { Link, Stack } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

import { StatusView } from "@/components/StatusView";
import { useFranchises } from "@/hooks/useFranchises";

export default function FranchisesScreen() {
  const { data: franchises, isPending, error } = useFranchises();

  return (
    <>
      <Stack.Screen options={{ title: "Franchises" }} />
      {isPending ? (
        <StatusView kind="loading" />
      ) : error ? (
        <StatusView kind="error" message="Couldn't load franchises." detail={error.message} />
      ) : franchises.length === 0 ? (
        <StatusView kind="empty" message="No franchises yet" />
      ) : (
        <FlatList
          data={franchises}
          keyExtractor={(franchise) => String(franchise.id)}
          ItemSeparatorComponent={() => <View className="h-px bg-gray-200" />}
          renderItem={({ item }) => (
            <Link href={{ pathname: "/franchises/[franchiseId]/lineups", params: { franchiseId: item.id } }} asChild>
              <Pressable className="bg-white px-4 py-4 active:bg-gray-100">
                <Text className="text-lg font-semibold">{item.name}</Text>
                {item.city ? <Text className="text-sm text-gray-500">{item.city}</Text> : null}
              </Pressable>
            </Link>
          )}
        />
      )}
    </>
  );
}
