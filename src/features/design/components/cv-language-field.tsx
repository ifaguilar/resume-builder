import { TriangleAlertIcon } from "lucide-react";

import { OptionCards } from "#/features/design/components/option-cards";
import { CV_LANGUAGE_OPTIONS } from "#/features/design/constants";
import { NO_CV_LANGUAGE } from "#/features/languages/constants";
import type { CvLanguage } from "#/features/languages/constants";
import { m } from "#/paraglide/messages.js";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "#/shared/components/ui/field";

export function CvLanguageField({
  value,
  unsupported,
  onChange,
}: {
  value: CvLanguage;
  unsupported: string | undefined;
  onChange: (value: CvLanguage) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">
        {m.languages_cv_language_legend()}
      </FieldLegend>
      <FieldDescription>{m.languages_cv_language_tip()}</FieldDescription>
      {unsupported === undefined ? null : (
        <p className="flex items-center gap-2 text-sm text-warning">
          <TriangleAlertIcon className="size-4 shrink-0" aria-hidden />
          {m.languages_cv_language_unsupported({ value: unsupported })}
        </p>
      )}
      <OptionCards
        options={CV_LANGUAGE_OPTIONS}
        value={unsupported === undefined ? value : NO_CV_LANGUAGE}
        onChange={onChange}
        className="grid-cols-1 @lg/form:grid-cols-2"
      />
    </FieldSet>
  );
}
