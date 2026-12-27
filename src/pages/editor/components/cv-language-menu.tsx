import { useSelector } from "@tanstack/react-form";
import { LanguagesIcon, TriangleAlertIcon } from "lucide-react";
import { useId } from "react";

import { CV_LANGUAGES, NO_CV_LANGUAGE } from "#/features/languages/constants";
import {
  cvLanguage,
  unsupportedCvLanguage,
} from "#/features/languages/cv-language";
import { languageName } from "#/features/languages/language-name";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { m } from "#/paraglide/messages.js";
import { LanguageCode } from "#/shared/components/language-code";
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "#/shared/components/ui/dropdown-menu";

export function CvLanguageMenu({
  form,
  compact,
}: {
  form: ResumeForm;
  compact: boolean;
}) {
  const noteId = useId();
  const meta = useSelector(form.store, (state) => state.values.meta);
  const language = cvLanguage({ meta });
  const unsupported = unsupportedCvLanguage({ meta });

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <LanguagesIcon />
        <span className="flex min-w-0 flex-col">
          <span>{m.languages_cv_language_legend()}</span>
          <span className="truncate text-xs text-muted-foreground">
            {languageName(unsupported ?? language)}
          </span>
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        side={compact ? "bottom" : "right"}
        className="w-60"
      >
        {unsupported === undefined ? (
          <p
            id={noteId}
            className="px-3 pt-2 pb-1.5 text-xs text-pretty text-muted-foreground"
          >
            {m.languages_cv_language_tip()}
          </p>
        ) : (
          <p
            id={noteId}
            className="flex gap-2 px-3 pt-2 pb-1.5 text-xs text-pretty text-warning"
          >
            <TriangleAlertIcon className="size-4 shrink-0" aria-hidden />
            {m.languages_cv_language_unsupported({
              value: languageName(unsupported),
            })}
          </p>
        )}
        <DropdownMenuRadioGroup
          aria-label={m.languages_cv_language_legend()}
          aria-describedby={noteId}
          value={unsupported === undefined ? language : NO_CV_LANGUAGE}
          onValueChange={(next) => {
            const chosen = CV_LANGUAGES.find((item) => item === next);
            if (chosen) {
              form.setFieldValue("meta.language", chosen);
            }
          }}
        >
          {CV_LANGUAGES.map((item) => (
            <DropdownMenuRadioItem
              key={item}
              value={item}
              lang={item}
              closeOnClick
            >
              <LanguageCode
                code={item}
                className="font-medium text-muted-foreground"
              />
              {languageName(item)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
