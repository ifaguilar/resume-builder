import type { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { CheckIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { FieldLegend, FieldSet } from "#/shared/components/ui/field";
import { Label } from "#/shared/components/ui/label";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

export function OptionList({
  legend,
  value,
  onValueChange,
  children,
}: {
  legend: string;
  value: string;
  onValueChange: RadioGroupPrimitive.Props["onValueChange"];
  children: ReactNode;
}) {
  return (
    <FieldSet className="gap-0">
      <FieldLegend
        variant="label"
        className="mb-1.5 text-muted-foreground data-[variant=label]:text-xs"
      >
        {legend}
      </FieldLegend>
      <RadioGroup
        value={value}
        onValueChange={onValueChange}
        className="gap-0.5"
      >
        {children}
      </RadioGroup>
    </FieldSet>
  );
}

export function OptionRow({
  id,
  value,
  icon: Icon,
  lang,
  children,
}: {
  id: string;
  value: string;
  icon?: LucideIcon;
  lang?: string;
  children: ReactNode;
}) {
  return (
    <Label
      htmlFor={id}
      className="group/option w-full gap-2.5 rounded-lg px-2.5 py-2 leading-snug font-normal hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-data-checked:bg-muted"
    >
      {Icon ? (
        <Icon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground group-has-data-checked/option:text-primary"
        />
      ) : null}
      <span lang={lang} className="flex-1">
        {children}
      </span>
      <RadioGroupItem value={value} id={id} className="sr-only absolute" />
      <CheckIcon
        aria-hidden
        className="hidden size-4 shrink-0 text-primary group-has-data-checked/option:block"
      />
    </Label>
  );
}
