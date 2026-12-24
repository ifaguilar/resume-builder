import { cn } from "cn";
import { Fragment } from "react";
import type { ReactNode } from "react";

import type { FieldRow } from "#/features/resume-form/field-layouts";
import type { FieldComponents } from "#/features/resume-form/use-resume-form";

type FieldRowsProps<N extends string> = {
  rows: readonly FieldRow<N>[];
  renderField: (name: N) => ReactNode;
};

export function FieldRows<N extends string>({
  rows,
  renderField,
}: FieldRowsProps<N>) {
  return rows.map((row) => {
    const fields = row.names.map((name) => (
      <Fragment key={name}>{renderField(name)}</Fragment>
    ));
    const key = row.names.join();
    return row.grid === undefined ? (
      <Fragment key={key}>{fields}</Fragment>
    ) : (
      <div
        key={key}
        className={cn(
          "grid grid-cols-1 gap-x-4 gap-y-6",
          row.grid === "pair" && "@lg/form:grid-cols-2",
          row.grid === "widePair" && "@2xl/form:grid-cols-2",
          row.grid === "language" && "@2xl/form:grid-cols-[2fr_3fr_1fr]",
          row.grid === "profile" && "@xl/form:grid-cols-[1fr_2fr]",
          row.grid === "location" &&
            "@lg/form:grid-cols-2 @2xl/form:grid-cols-3 @lg/form:[&>:last-child]:col-span-2 @2xl/form:[&>:last-child]:col-span-1",
        )}
      >
        {fields}
      </div>
    );
  });
}

export type FieldRenderers<N extends string, P = undefined> = Record<
  N,
  (field: FieldComponents, props: P) => ReactNode
>;
