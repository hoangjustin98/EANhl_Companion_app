import { useState } from "react";
import { Text, View } from "react-native";

import { FormField } from "@/components/FormField";
import { FormInput } from "@/components/FormInput";
import { FormModal, FormScreen } from "@/components/FormModal";
import { TeamColorPicker, type TeamColors } from "@/components/franchises/TeamColorPicker";
import { LeagueSizeControl } from "@/components/LeagueSizeControl";
import type { FranchiseInput } from "@/db/franchises";
import type { Franchise, LeagueSize } from "@/db/types";
import { DEFAULT_TEAM_COLOR } from "@/lib/theme";

const MAX_TEXT_LENGTH = 30;
const FULL_WIDTH = { width: "100%" } as const;

type FranchiseFormProps = {
  visible: boolean;
  title: string;
  /** The franchise being edited, or null when creating one. */
  franchise: Franchise | null;
  saving: boolean;
  onSubmit: (input: FranchiseInput) => void;
  onCancel: () => void;
};

export function FranchiseForm({ visible, ...props }: FranchiseFormProps) {
  return (
    <FormModal visible={visible} onCancel={props.onCancel}>
      <FranchiseFields {...props} />
    </FormModal>
  );
}

function FranchiseFields({ title, franchise, saving, onSubmit, onCancel }: Omit<FranchiseFormProps, "visible">) {
  const [name, setName] = useState(franchise?.name ?? "");
  const [city, setCity] = useState(franchise?.city ?? "");
  const [leagueSize, setLeagueSize] = useState<LeagueSize>(franchise?.leagueSize ?? 32);
  const [colors, setColors] = useState<TeamColors>({
    primary: franchise?.primaryColor ?? DEFAULT_TEAM_COLOR,
    secondary: franchise?.secondaryColor ?? null,
  });
  const [showErrors, setShowErrors] = useState(false);

  const trimmedName = name.trim();
  const nameError = trimmedName === "" ? "Enter a team name" : null;

  const save = () => {
    if (nameError) {
      setShowErrors(true);
      return;
    }
    onSubmit({
      name: trimmedName,
      city: city.trim() || null,
      leagueSize,
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
    });
  };

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <FormField label="Team name" error={showErrors ? nameError : null}>
        <FormInput
          value={name}
          onChangeText={setName}
          maxLength={MAX_TEXT_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus={franchise === null}
          placeholder="e.g. Aliens"
        />
      </FormField>

      <FormField label="City (optional)">
        <FormInput
          value={city}
          onChangeText={setCity}
          maxLength={MAX_TEXT_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          placeholder="e.g. Regina"
        />
      </FormField>

      <FormField label="League size">
        {franchise === null ? (
          <>
            <View style={FULL_WIDTH}>
              <LeagueSizeControl value={leagueSize} onChange={setLeagueSize} />
            </View>
            <Text className="text-center text-sm text-muted">
              {"33 if you created a custom team. This can't be changed later."}
            </Text>
          </>
        ) : (
          <>
            <Text className="text-lg font-semibold text-fg">{leagueSize} teams</Text>
            <Text className="text-center text-sm text-muted">Set when the franchise was created.</Text>
          </>
        )}
      </FormField>

      <FormField label="Team colours">
        <TeamColorPicker primary={colors.primary} secondary={colors.secondary} onChange={setColors} />
      </FormField>
    </FormScreen>
  );
}
