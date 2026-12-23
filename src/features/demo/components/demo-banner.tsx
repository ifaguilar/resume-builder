import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";

import { TourStart } from "#/features/demo/components/tour-start";
import { EDITOR_PATH } from "#/features/demo/constants";
import { hasStoredDraft } from "#/features/storage/has-draft";
import { m } from "#/paraglide/messages.js";

export function DemoBanner() {
  const [hasDraft] = useState(hasStoredDraft);
  return (
    <aside
      aria-label={m.demo_badge()}
      className="flex shrink-0 items-center gap-3 border-b border-purple-200 bg-purple-50 px-3 py-2 text-sm sm:px-6 dark:border-purple-900 dark:bg-purple-950/60"
    >
      <span className="shrink-0 rounded-4xl bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
        {m.demo_badge()}
      </span>
      <p className="min-w-0 flex-1 lg:hidden">
        <span className="hidden sm:inline">{m.demo_banner_short()}</span>
      </p>
      <p className="hidden min-w-0 flex-1 lg:block">
        {m.demo_banner_safe()}{" "}
        <span className="hidden text-muted-foreground xl:inline">
          {m.demo_banner_lasts()}
        </span>
      </p>
      <TourStart />
      <a
        href={EDITOR_PATH}
        className="flex shrink-0 items-center gap-1 rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="lg:hidden">{m.demo_open_own()}</span>
        <span className="hidden lg:inline">
          {hasDraft ? m.landing_continue() : m.landing_start()}
        </span>
        <ArrowRightIcon aria-hidden className="size-4" />
      </a>
    </aside>
  );
}
