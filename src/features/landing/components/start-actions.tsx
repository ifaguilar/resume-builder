import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";

import { DEMO_PATH, EDITOR_PATH } from "#/features/landing/constants";
import { hasStoredDraft } from "#/features/storage/has-draft";
import { m } from "#/paraglide/messages.js";
import { buttonVariants } from "#/shared/components/ui/button";

export function StartButton() {
  const [hasDraft] = useState(hasStoredDraft);
  return (
    <a href={EDITOR_PATH} className={cn(buttonVariants({ size: "xl" }))}>
      {hasDraft ? m.landing_continue() : m.landing_start()}
      <ArrowRightIcon data-icon="inline-end" />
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
