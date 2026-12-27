import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";

import { hasStoredDraft } from "#/features/storage/has-draft";
import { TourStart } from "#/pages/demo/components/tour-start";
import { m } from "#/paraglide/messages.js";
import { buttonVariants } from "#/shared/components/ui/button";
import { EDITOR_PATH } from "#/shared/constants";

export function DemoBanner() {
  const [hasDraft] = useState(hasStoredDraft);
  return (
    <aside
      aria-label={m.demo_badge()}
      className="flex shrink-0 items-center gap-3 border-b bg-selected px-3 py-2 text-sm sm:px-6"
    >
      <span className="shrink-0 font-semibold text-primary">
        {m.demo_badge()}
      </span>
      <p className="min-w-0 flex-1 lg:hidden">
        <span className="hidden sm:inline">{m.demo_banner_short()}</span>
      </p>
      <p className="hidden min-w-0 flex-1 font-medium lg:block">
        {m.demo_banner_safe()}{" "}
        <span className="hidden font-normal text-foreground/75 xl:inline">
          {m.demo_banner_lasts()}
        </span>
      </p>
      <TourStart />
      <a
        href={EDITOR_PATH}
        className={buttonVariants({ size: "sm", variant: "outline" })}
      >
        <span className="lg:hidden">{m.demo_open_own()}</span>
        <span className="hidden lg:inline">
          {hasDraft ? m.landing_continue() : m.landing_start()}
        </span>
        <ArrowRightIcon aria-hidden data-icon="inline-end" />
      </a>
    </aside>
  );
}
