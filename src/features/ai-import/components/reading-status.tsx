import { useBlocker } from "@tanstack/react-router";
import { Loader2Icon } from "lucide-react";
import { useEffect, useState } from "react";

import { ANSWER_TIMEOUT_MINUTES } from "#/features/ai-import/constants";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { MS_PER_SECOND } from "#/shared/constants";
import { useFocusOnMount } from "#/shared/lib/use-focus-on-mount";

function letThrough() {
  return false;
}

function useSeconds(): number {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => {
      setSeconds(Math.floor((performance.now() - start) / MS_PER_SECOND));
    }, MS_PER_SECOND);
    return () => clearInterval(timer);
  }, []);
  return seconds;
}

export function ReadingStatus({
  file,
  provider,
  onCancel,
}: {
  file: File;
  provider: AiProvider;
  onCancel: () => void;
}) {
  const seconds = useSeconds();
  const titleRef = useFocusOnMount<HTMLHeadingElement>();
  useBlocker({ shouldBlockFn: letThrough, enableBeforeUnload: true });

  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border p-4 sm:p-6">
      <div className="flex w-full gap-3">
        <Loader2Icon
          aria-hidden
          className="mt-0.5 size-5 shrink-0 animate-spin text-primary"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
          <h3
            ref={titleRef}
            tabIndex={-1}
            className="text-base font-medium outline-none"
          >
            {m.ai_import_reading(provider)}
          </h3>
          <p className="wrap-anywhere text-muted-foreground">{file.name}</p>
          <p className="text-muted-foreground">
            {m.ai_import_wait({ minutes: ANSWER_TIMEOUT_MINUTES })}
          </p>
        </div>
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {m.ai_import_seconds({ seconds })}
        </span>
      </div>
      <Button variant="outline" size="sm" onClick={onCancel}>
        {m.shared_cancel()}
      </Button>
    </section>
  );
}
