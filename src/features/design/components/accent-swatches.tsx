import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { CheckIcon, PipetteIcon } from "lucide-react";

import { ACCENT_OPTIONS, CUSTOM_ACCENT } from "#/features/design/constants";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { cn } from "#/shared/lib/utils";

const SWATCH =
  "flex size-8 shrink-0 items-center justify-center rounded-full border ring-offset-2 ring-offset-panel outline-none focus-visible:ring-3 focus-visible:ring-ring data-checked:not-focus-visible:ring-2 data-checked:not-focus-visible:ring-foreground";

export function AccentSwatches({
  value,
  onChange,
}: {
  value: string;
  onChange?: (choice: string) => void;
}) {
  return (
    <RadioGroup
      aria-label={m.design_accent_legend()}
      value={value}
      onValueChange={onChange}
      className="flex flex-wrap items-center gap-2"
    >
      {ACCENT_OPTIONS.map((option) => (
        <IconTooltip key={option.value} label={option.title()}>
          <Radio.Root
            value={option.value}
            className={cn(
              SWATCH,
              "border-black/10 text-white dark:border-white/30",
            )}
            style={{ backgroundColor: option.value }}
          >
            <Radio.Indicator>
              <CheckIcon className="size-4" aria-hidden />
            </Radio.Indicator>
          </Radio.Root>
        </IconTooltip>
      ))}
      <IconTooltip label={m.design_accent_custom()}>
        <Radio.Root
          value={CUSTOM_ACCENT}
          className={cn(SWATCH, "border-input bg-card")}
        >
          <PipetteIcon className="size-4" aria-hidden />
        </Radio.Root>
      </IconTooltip>
    </RadioGroup>
  );
}
