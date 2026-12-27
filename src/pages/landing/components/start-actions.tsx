import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";

import { hasStoredDraft } from "#/features/storage/has-draft";
import { m } from "#/paraglide/messages.js";
import { buttonVariants } from "#/shared/components/ui/button";
import { DEMO_PATH, EDITOR_PATH } from "#/shared/constants";

export function StartButton() {
  const [hasDraft] = useState(hasStoredDraft);
  return (
    <a href={EDITOR_PATH} className={cn(buttonVariants({ size: "xl" }))}>
      {hasDraft ? m.landing_continue() : m.landing_start()}
      <ArrowRightIcon
        data-icon="inline-end"
        className="transition-transform duration-300 ease-out group-hover/button:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
      />
    </a>
  );
}

export function DemoButton() {
  return (
    <a
      href={DEMO_PATH}
      className={cn(buttonVariants({ size: "xl", variant: "outline" }))}
    >
      {m.landing_try_demo()}
    </a>
  );
}
