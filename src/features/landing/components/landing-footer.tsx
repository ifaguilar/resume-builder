import { GlobeIcon } from "lucide-react";

import { AuthorLogo } from "#/features/landing/components/author-logo";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  FOOTER_ROW_QUERY,
} from "#/features/landing/constants";
import { UiLanguageField } from "#/features/languages/components/ui-language-field";
import { languageName } from "#/features/languages/language-name";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";
import { Button } from "#/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "#/shared/components/ui/popover";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function LandingFooter() {
  const row = useMediaQuery(FOOTER_ROW_QUERY);
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-8 sm:flex-row sm:justify-between 2xl:max-w-7xl">
        <a
          href={AUTHOR_URL}
          target="_blank"
          rel="noreferrer"
          aria-label={m.landing_built_by_label({ name: AUTHOR_NAME })}
          className="flex flex-col items-center gap-2 rounded-lg text-muted-foreground transition-opacity hover:opacity-75 sm:flex-row sm:gap-3"
        >
          <span className="text-xs font-semibold tracking-widest uppercase">
            {m.landing_built_by()}
          </span>
          <AuthorLogo />
        </a>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-sm text-muted-foreground">
          <span>{m.landing_license()}</span>
          <Popover>
            <PopoverTrigger
              render={<Button variant="outline" size="sm" />}
              className="text-foreground"
            >
              <GlobeIcon data-icon="inline-start" />
              {languageName(getLocale())}
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align={row ? "end" : "center"}
              className="w-72 sm:w-84"
            >
              <PopoverTitle className="sr-only">
                {m.landing_language_legend()}
              </PopoverTitle>
              <UiLanguageField legend={m.landing_language_legend()} />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </footer>
  );
}
