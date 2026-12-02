import { Pressable, Text, View } from "react-native";

import { HEADER } from "@/components/formStyles";

type FormHeaderProps = { title: string; saving: boolean; onCancel: () => void; onSave: () => void };

/** The Cancel / title / Save bar at the top of a form. */
export function FormHeader({ title, saving, onCancel, onSave }: FormHeaderProps) {
  return (
    <View style={HEADER} className="border-b border-gray-200">
      <Pressable
        onPress={onCancel}
        accessibilityRole="button"
        className="min-h-12 min-w-20 items-center justify-center rounded-lg px-4 active:bg-gray-100"
      >
        <Text className="text-lg text-blue-600">Cancel</Text>
      </Pressable>
      <Text className="flex-1 text-center text-lg font-semibold" numberOfLines={1}>
        {title}
      </Text>
      <Pressable
        onPress={onSave}
        disabled={saving}
        accessibilityRole="button"
        className="min-h-12 min-w-20 items-center justify-center rounded-lg px-4 active:bg-blue-50"
      >
        <Text className={`text-lg font-semibold ${saving ? "text-gray-400" : "text-blue-600"}`}>Save</Text>
      </Pressable>
    </View>
  );
}
