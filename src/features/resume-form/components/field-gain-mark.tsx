import { CheckIcon } from "lucide-react";
import { use } from "react";

import { FieldGainsContext } from "#/features/resume-form/components/field-gains-context";
import { GainChip } from "#/features/resume-form/components/gain-chip";

export function FieldGainMark({ name }: { name: string }) {
  const gain = use(FieldGainsContext).get(name);
  if (gain === undefined) {
    return null;
  }
  return (
    <span aria-hidden className="flex shrink-0">
      {gain.done ? (
        <CheckIcon className="size-4 text-success" />
      ) : (
        <GainChip points={gain.points} />
      )}
    </span>
  );
}
