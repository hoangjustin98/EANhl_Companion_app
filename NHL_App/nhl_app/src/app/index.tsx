import { Link, Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";

import { confirmDestructive, showSaveError } from "@/components/alerts";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { FranchiseForm } from "@/components/franchises/FranchiseForm";
import { FranchisesTitle } from "@/components/franchises/FranchisesTitle";
import { SlotSheet } from "@/components/SlotSheet";
import { StatusView } from "@/components/StatusView";
import { useTheme } from "@/components/ThemeProvider";
import type { FranchiseInput } from "@/db/franchises";
import type { Franchise } from "@/db/types";
import { useCreateFranchise, useDeleteFranchise, useUpdateFranchise } from "@/hooks/useFranchiseMutations";
import { useFranchises } from "@/hooks/useFranchises";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const LIST = { gap: 12, padding: 16, paddingBottom: 48 } as const;
const ROW = { flexDirection: "row", alignItems: "stretch" } as const;
const STRIPE = { width: 8 } as const;
const ROW_MAIN = { flex: 1, gap: 2, paddingHorizontal: 16, paddingVertical: 18 } as const;
const NAME = { fontSize: 20, fontWeight: "800" } as const;
const BADGE = {
  alignSelf: "flex-start",
  marginTop: 6,
  paddingHorizontal: 8,
  paddingVertical: 2,
  borderRadius: 999,
  borderWidth: 1,
} as const;
const MORE = { width: 56, alignItems: "center", justifyContent: "center" } as const;
const EMPTY = { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 } as const;

type FormState = { franchise: Franchise | null };

export default function FranchisesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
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
    confirmDestructive({
      title: `Delete ${franchise.name}?`,
      message: "This removes its lineups, drafts and scouting for good.",
      action: "Delete",
      onConfirm: () => deleteFranchise.mutate(franchise.id, { onError: showSaveError }),
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Franchises",
          headerTitle: ({ children }) => <FranchisesTitle>{children}</FranchisesTitle>,
          headerRight: () => (
            <Pressable onPress={openNew} accessibilityRole="button" className="min-h-12 justify-center px-2">
              <Text className="text-lg font-semibold text-accent">+ New</Text>
            </Pressable>
          ),
        }}
      />
      {isPending ? (
        <StatusView kind="loading" />
      ) : error ? (
        <StatusView kind="error" message="Couldn't load franchises." detail={error.message} />
      ) : franchises.length === 0 ? (
        <View style={EMPTY} className="bg-bg">
          <Text className="text-base text-muted">No franchises yet</Text>
          <Button label="+ New franchise" onPress={openNew} />
        </View>
      ) : (
        <FlatList
          data={franchises}
          className="bg-bg"
          contentContainerStyle={LIST}
          keyExtractor={(franchise) => String(franchise.id)}
          renderItem={({ item }) => (
            <Card>
              <View style={ROW}>
                <View style={[STRIPE, { backgroundColor: item.primaryColor }]} />
                <Link href={{ pathname: "/franchises/[franchiseId]/lineups", params: { franchiseId: item.id } }} asChild>
                  <Pressable style={ROW_MAIN} className="active:opacity-70">
                    <Text style={[NAME, { color: colors.fg }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    {item.city ? <Text className="text-base text-muted">{item.city}</Text> : null}
                    <View style={[BADGE, { borderColor: colors.line }]}>
                      <Text className="text-xs font-semibold text-muted">{item.leagueSize} teams</Text>
                    </View>
                  </Pressable>
                </Link>
                <Pressable
                  onPress={() => setSheet(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} options`}
                  style={MORE}
                  className="active:opacity-60"
                >
                  <Text className="text-2xl text-faint">⋯</Text>
                </Pressable>
              </View>
            </Card>
          )}
        />
      )}

      <SlotSheet
        visible={sheet !== null}
        title={sheet?.name ?? ""}
        actions={
          sheet
            ? [
                { label: "Edit franchise", onPress: () => setForm({ franchise: sheet }) },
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
