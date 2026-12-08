import { use } from "react";

import { FieldGainsContext } from "#/features/resume-form/components/field-gains-context";
import { GainChip } from "#/features/resume-form/components/gain-chip";

export function FieldGainMark({ name }: { name: string }) {
  const points = use(FieldGainsContext).get(name);
  if (points === undefined) {
    return null;
  }
  return (
    <span aria-hidden className="flex shrink-0">
      <GainChip points={points} />
    </span>
  );
}
