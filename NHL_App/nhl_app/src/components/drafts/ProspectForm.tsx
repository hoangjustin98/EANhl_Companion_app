import { useState } from "react";
import { View } from "react-native";

import { Chip } from "@/components/Chip";
import { DetailsFields, useDetailsFields, type DetailsValues } from "@/components/DetailsFields";
import { FormField } from "@/components/FormField";
import { FormModal, FormScreen } from "@/components/FormModal";
import { CHIPS } from "@/components/formStyles";
import type { ProspectInput } from "@/db/drafts";
import type { OverallEntry, Prospect } from "@/db/types";

type PickOption = { id: number; overallPick: number };

type ProspectFormProps = {
  visible: boolean;
  title: string;
  /** The prospect being edited, or null when adding one. */
  prospect: Prospect | null;
  /** The pick a new prospect starts on, e.g. when added from that pick. */
  initialPickId: number | null;
  /** Picks in the class with no other prospect on them. */
  openPicks: PickOption[];
  saving: boolean;
  /** Past overalls of the prospect being edited, newest first; empty when adding one. */
  history: OverallEntry[];
  onRemoveHistoryEntry: (entry: OverallEntry) => void;
  onSubmit: (input: ProspectInput) => void;
  onCancel: () => void;
};

export function ProspectForm({ visible, ...props }: ProspectFormProps) {
  return (
    <FormModal visible={visible} onCancel={props.onCancel}>
      <ProspectFields {...props} />
    </FormModal>
  );
}

const BLANK_PROSPECT: DetailsValues = {
  name: "",
  position: null,
  secondaryPosition: null,
  overall: null,
  age: null,
  potential: null,
  confidence: null,
};

function ProspectFields({
  title,
  prospect,
  initialPickId,
  openPicks,
  saving,
  history,
  onRemoveHistoryEntry,
  onSubmit,
  onCancel,
}: Omit<ProspectFormProps, "visible">) {
  const fields = useDetailsFields(prospect ?? BLANK_PROSPECT, { isNew: prospect === null, alwaysRequirePotential: true });
  const [pickId, setPickId] = useState<number | null>(prospect ? prospect.draftPickId : initialPickId);

  const save = () => {
    const details = fields.read();
    if (details && details.potential !== null) {
      onSubmit({ ...details, potential: details.potential, draftPickId: pickId });
    }
  };

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <DetailsFields
        fields={fields}
        namePlaceholder="Prospect name"
        autoFocus={prospect === null}
        history={history}
        onRemoveHistoryEntry={onRemoveHistoryEntry}
      />

      <FormField label="Pick">
        <View style={CHIPS}>
          <Chip label="No pick" selected={pickId === null} onPress={() => setPickId(null)} />
          {openPicks.map((pick) => (
            <Chip
              key={pick.id}
              label={`#${pick.overallPick}`}
              selected={pick.id === pickId}
              onPress={() => setPickId(pick.id)}
            />
          ))}
        </View>
      </FormField>
    </FormScreen>
  );
}
