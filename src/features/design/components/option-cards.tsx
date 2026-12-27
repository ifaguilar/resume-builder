import { useId } from "react";
import type { ReactNode } from "react";

import {
  TEMPLATE_IMAGE_HEIGHT,
  TEMPLATE_IMAGE_WIDTH,
} from "#/features/design/constants";
import type { CardOption } from "#/features/design/constants";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

type OptionCardsProps<T extends string> = {
  options: readonly CardOption<T>[];
  value: string;
  onChange?: (value: T) => void;
  className: string;
  cardClassName?: string;
  imageLoading?: "lazy";
  pickedMark?: ReactNode;
};

export function OptionCards<T extends string>({
  options,
  value,
  onChange,
  className,
  cardClassName,
  imageLoading,
  pickedMark,
}: OptionCardsProps<T>) {
  const id = useId();

  function pick(next: string) {
    const option = options.find((item) => item.value === next);
    if (option) {
      onChange?.(option.value);
    }
  }

  return (
    <RadioGroup value={value} onValueChange={pick} className={className}>
      {options.map((option) => {
        const optionId = `${id}-${option.value}`;
        const title = (
          <FieldTitle lang={option.lang}>{option.title()}</FieldTitle>
        );
        const radio = <RadioGroupItem value={option.value} id={optionId} />;
        return (
          <FieldLabel
            key={option.value}
            htmlFor={optionId}
            className={cardClassName}
          >
            {option.image === undefined ? (
              <Field orientation="horizontal">
                <FieldContent>
                  {title}
                  {option.details?.().map((detail) => (
                    <FieldDescription
                      key={detail}
                      lang={option.lang}
                      className="tabular-nums"
                    >
                      {detail}
                    </FieldDescription>
                  ))}
                </FieldContent>
                {radio}
              </Field>
            ) : (
              <Field>
                <img
                  loading={imageLoading}
                  src={option.image}
                  alt=""
                  width={TEMPLATE_IMAGE_WIDTH}
                  height={TEMPLATE_IMAGE_HEIGHT}
                  decoding="async"
                  className="rounded-sm bg-white ring-1 ring-neutral-950/10 dark:ring-white/10 dark:brightness-92"
                />
                <div className="flex items-center justify-between gap-2">
                  {title}
                  {radio}
                </div>
              </Field>
            )}
            {option.value === value ? pickedMark : null}
          </FieldLabel>
        );
      })}
    </RadioGroup>
  );
}
