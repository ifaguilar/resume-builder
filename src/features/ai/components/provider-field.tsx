import { cn } from "cn";

import type { AiProvider } from "#/features/ai/providers/provider";
import { AI_PROVIDERS, providerById } from "#/features/ai/providers/providers";
import { m } from "#/paraglide/messages.js";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

const NO_PROVIDER = "";

export function ProviderField({
  value,
  onChange,
}: {
  value: AiProvider | undefined;
  onChange: (provider: AiProvider) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.ai_provider_legend()}</FieldLegend>
      <RadioGroup
        value={value?.id ?? NO_PROVIDER}
        onValueChange={(next) => {
          const provider = providerById(next);
          if (provider) {
            onChange(provider);
          }
        }}
        className="grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {AI_PROVIDERS.map((provider) => (
          <FieldLabel key={provider.id} htmlFor={`ai-provider-${provider.id}`}>
            <Field orientation="horizontal">
              <img
                src={provider.logo.url}
                alt=""
                className={cn(
                  "size-5 shrink-0",
                  provider.logo.singleColour && "dark:invert",
                )}
              />
              <FieldContent>
                <FieldTitle>{provider.name}</FieldTitle>
                <FieldDescription>{provider.product}</FieldDescription>
              </FieldContent>
              <RadioGroupItem
                value={provider.id}
                id={`ai-provider-${provider.id}`}
              />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
