import { Link, Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";

import { FranchiseForm } from "@/components/franchises/FranchiseForm";
import { SlotSheet } from "@/components/lineups/SlotSheet";
import { StatusView } from "@/components/StatusView";
import type { FranchiseInput } from "@/db/franchises";
import type { Franchise } from "@/db/types";
import { useCreateFranchise, useDeleteFranchise, useUpdateFranchise } from "@/hooks/useFranchiseMutations";
import { useFranchises } from "@/hooks/useFranchises";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const ROW = { flexDirection: "row", alignItems: "stretch", backgroundColor: "#ffffff" } as const;
const ROW_MAIN = { flex: 1, paddingHorizontal: 16, paddingVertical: 16 } as const;
const MORE = { width: 56, alignItems: "center", justifyContent: "center" } as const;
const EMPTY = { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 } as const;

type FormState = { franchise: Franchise | null };

function showSaveError(error: Error) {
  Alert.alert("Couldn't save the change.", error.message);
}

export default function FranchisesScreen() {
  const router = useRouter();
  const { data: franchises, isPending, error } = useFranchises();
  const [sheet, setSheet] = useState<Franchise | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const createFranchise = useCreateFranchise();
  const updateFranchise = useUpdateFranchise();
  const deleteFranchise = useDeleteFranchise();

  const openNew = () => setForm({ franchise: null });
  const closeForm = () => setForm(null);

  const submit = (input: FranchiseInput) => {
    const editing = form?.franchise;
    if (editing) {
      updateFranchise.mutate({ id: editing.id, input }, { onSuccess: closeForm, onError: showSaveError });
      return;
    }
    createFranchise.mutate(input, {
      onSuccess: (franchiseId) => {
        closeForm();
        Alert.alert(`${input.name} created`, undefined, [
          { text: "Stay on list", style: "cancel" },
          {
            text: "Open",
            onPress: () =>
              router.push({ pathname: "/franchises/[franchiseId]/lineups", params: { franchiseId } }),
          },
        ]);
      },
      onError: showSaveError,
    });
  };

  const confirmDelete = (franchise: Franchise) => {
    setSheet(null);
    Alert.alert(`Delete ${franchise.name}?`, "This removes its lineups, drafts and scouting for good.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteFranchise.mutate(franchise.id, { onError: showSaveError }),
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Franchises",
          headerRight: () => (
            <Pressable onPress={openNew} accessibilityRole="button" className="min-h-12 justify-center px-2">
              <Text className="text-lg font-semibold text-blue-600">+ New</Text>
            </Pressable>
          ),
        }}
      />
      {isPending ? (
        <StatusView kind="loading" />
      ) : error ? (
        <StatusView kind="error" message="Couldn't load franchises." detail={error.message} />
      ) : franchises.length === 0 ? (
        <View style={EMPTY}>
          <Text className="text-base text-gray-700">No franchises yet</Text>
          <Pressable
            onPress={openNew}
            accessibilityRole="button"
            className="min-h-12 items-center justify-center rounded-lg bg-blue-600 px-8 active:bg-blue-700"
          >
            <Text className="text-base font-semibold text-white">+ New franchise</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={franchises}
          keyExtractor={(franchise) => String(franchise.id)}
          ItemSeparatorComponent={() => <View className="h-px bg-gray-200" />}
          renderItem={({ item }) => (
            <View style={ROW}>
              <Link href={{ pathname: "/franchises/[franchiseId]/lineups", params: { franchiseId: item.id } }} asChild>
                <Pressable style={ROW_MAIN} className="active:bg-gray-100">
                  <Text className="text-lg font-semibold">{item.name}</Text>
                  {item.city ? <Text className="text-sm text-gray-500">{item.city}</Text> : null}
                </Pressable>
              </Link>
              <Pressable
                onPress={() => setSheet(item)}
                accessibilityRole="button"
                accessibilityLabel={`${item.name} options`}
                style={MORE}
                className="active:bg-gray-100"
              >
                <Text className="text-2xl text-gray-500">⋯</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <SlotSheet
        visible={sheet !== null}
        title={sheet?.name ?? ""}
        actions={
          sheet
            ? [
                { label: "Edit franchise", onPress: () => { setSheet(null); setForm({ franchise: sheet }); } },
                { label: "Delete franchise", destructive: true, onPress: () => confirmDelete(sheet) },
              ]
            : []
        }
        onClose={() => setSheet(null)}
      />

      <FranchiseForm
        visible={form !== null}
        title={form?.franchise ? "Edit franchise" : "New franchise"}
        franchise={form?.franchise ?? null}
        saving={createFranchise.isPending || updateFranchise.isPending}
        onSubmit={submit}
        onCancel={closeForm}
      />
    </>
  );
}
