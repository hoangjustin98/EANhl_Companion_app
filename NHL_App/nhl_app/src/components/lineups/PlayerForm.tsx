import { DetailsFields, useDetailsFields } from "@/components/DetailsFields";
import { FormModal, FormScreen } from "@/components/FormModal";
import type { PlayerInput } from "@/db/players";
import type { OverallEntry } from "@/db/types";

type PlayerFormProps = {
  visible: boolean;
  title: string;
  initial: PlayerInput;
  saving: boolean;
  /** Past overalls of the player being edited, newest first; empty when adding one. */
  history: OverallEntry[];
  onRemoveHistoryEntry: (entry: OverallEntry) => void;
  onSubmit: (input: PlayerInput) => void;
  onCancel: () => void;
};

export function PlayerForm({ visible, ...props }: PlayerFormProps) {
  return (
    <FormModal visible={visible} onCancel={props.onCancel}>
      <PlayerFields {...props} />
    </FormModal>
  );
}

function PlayerFields({
  title,
  initial,
  saving,
  history,
  onRemoveHistoryEntry,
  onSubmit,
  onCancel,
}: Omit<PlayerFormProps, "visible">) {
  const adding = initial.name === "";
  // A new player starts with a blank overall rather than 0.
  const fields = useDetailsFields(
    { ...initial, overall: adding ? null : initial.overall },
    { isNew: adding, alwaysRequirePotential: false },
  );

  const save = () => {
    const details = fields.read();
    if (details) {
      onSubmit(details);
    }
  };

  return (
    <FormScreen title={title} saving={saving} onCancel={onCancel} onSave={save}>
      <DetailsFields
        fields={fields}
        namePlaceholder="Player name"
        autoFocus={adding}
        history={history}
        onRemoveHistoryEntry={onRemoveHistoryEntry}
      />
    </FormScreen>
  );
}
