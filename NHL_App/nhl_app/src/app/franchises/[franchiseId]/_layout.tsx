import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, Tabs } from "expo-router";
import { useState, type ComponentProps } from "react";
import { Pressable, type ColorValue } from "react-native";

import { showSaveError } from "@/components/alerts";
import { NotesPanel } from "@/components/franchises/NotesPanel";
import { StatusView } from "@/components/StatusView";
import { TeamThemeProvider } from "@/components/ThemeProvider";
import { FranchiseProvider } from "@/hooks/useCurrentFranchise";
import { useFranchise } from "@/hooks/useFranchise";
import { useFranchiseIdParam } from "@/hooks/useFranchiseIdParam";
import { useSetFranchiseNotes } from "@/hooks/useFranchiseMutations";
import { readableText, teamAccent } from "@/lib/theme";

// Plain styles: some Tailwind layout classes didn't apply on the phone.
const NOTES_BUTTON = {
  flexDirection: "row",
  alignItems: "center",
  gap: 4,
  paddingVertical: 8,
  paddingHorizontal: 8,
  marginRight: 8,
} as const;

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
  // The text being edited, or null while the notes are closed.
  const [draft, setDraft] = useState<string | null>(null);
  const setNotes = useSetFranchiseNotes(franchiseId);

  if (isPending) {
    return <StatusView kind="loading" />;
  }
  if (error) {
    return <StatusView kind="error" message="Couldn't load this franchise." detail={error.message} />;
  }
  if (!franchise) {
    return <StatusView kind="empty" message="Franchise not found" />;
  }

  const hasNotes = franchise.notes.trim() !== "";
  const notesOpen = draft !== null;
  const saveNotes = () => {
    if (draft === null || setNotes.isPending) {
      return;
    }
    if (draft === franchise.notes) {
      setDraft(null);
      return;
    }
    setNotes.mutate(draft, { onSuccess: () => setDraft(null), onError: showSaveError });
  };
  const headerText = readableText(franchise.primaryColor);

  return (
    <TeamThemeProvider primary={franchise.primaryColor} secondary={franchise.secondaryColor}>
      <Stack.Screen
        options={{
          title: franchise.name,
          headerStyle: { backgroundColor: franchise.primaryColor },
          headerTintColor: headerText,
          headerRight: () => (
            <Pressable
              onPress={notesOpen ? saveNotes : () => setDraft(franchise.notes)}
              accessibilityRole="button"
              accessibilityLabel="Franchise notes"
              accessibilityState={{ expanded: notesOpen }}
              style={NOTES_BUTTON}
            >
              <Ionicons name={hasNotes ? "document-text" : "document-text-outline"} size={20} color={headerText} />
              <Ionicons name={notesOpen ? "chevron-up" : "chevron-down"} size={16} color={headerText} />
            </Pressable>
          ),
        }}
      />
      <FranchiseProvider franchise={franchise}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: teamAccent(franchise.primaryColor, franchise.secondaryColor),
          }}
        >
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
      </FranchiseProvider>
      {notesOpen ? (
        <NotesPanel
          text={draft}
          onChangeText={setDraft}
          saving={setNotes.isPending}
          onSave={saveNotes}
          onCancel={() => setDraft(null)}
        />
      ) : null}
    </TeamThemeProvider>
  );
}
