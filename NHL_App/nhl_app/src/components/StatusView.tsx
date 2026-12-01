import { ActivityIndicator, Text, View } from "react-native";

type StatusViewProps =
  | { kind: "loading" }
  | { kind: "error"; message: string; detail?: string }
  | { kind: "empty"; message: string };

export function StatusView(props: StatusViewProps) {
  return (
    <View className="flex-1 items-center justify-center gap-2 p-6">
      {props.kind === "loading" ? (
        <ActivityIndicator size="large" />
      ) : (
        <Text className="text-center text-base text-gray-700">{props.message}</Text>
      )}
      {props.kind === "error" && props.detail ? (
        <Text className="text-center text-sm text-gray-500">{props.detail}</Text>
      ) : null}
    </View>
  );
}
