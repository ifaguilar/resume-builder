import { useSelector } from "@tanstack/react-form";
import type { AnyFieldApi } from "@tanstack/react-form";
import { useState } from "react";

import { isFieldWarning } from "#/features/resume-form/resume-warnings-validator";
import type { FieldWarning } from "#/features/resume-form/resume-warnings-validator";

export function useVisibleWarnings(
  field: AnyFieldApi,
  { hideWhileFocused = true }: { hideWhileFocused?: boolean } = {},
) {
  const errors = useSelector(field.store, (state) => state.meta.errors);
  const [isFocused, setIsFocused] = useState(false);

  const warnings: FieldWarning[] =
    hideWhileFocused && isFocused ? [] : errors.flat().filter(isFieldWarning);

  return {
    warnings,
    isInvalid: warnings.length > 0,
    focusProps: {
      onFocus: () => setIsFocused(true),
      onBlur: () => {
        setIsFocused(false);
        field.handleBlur();
      },
    },
  };
}
