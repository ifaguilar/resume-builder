import { CircleCheckIcon, Trash2Icon } from "lucide-react";
import type { RefObject } from "react";

import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function KeyReady({
  provider,
  titleRef,
  onRemove,
}: {
  provider: AiProvider;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onRemove: () => void;
}) {
  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
      <div className="flex gap-3">
        <CircleCheckIcon
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-success"
        />
        <div className="flex flex-col gap-1 text-sm">
          <h3
            ref={titleRef}
            tabIndex={-1}
            className="text-base font-semibold outline-none"
          >
            {m.ai_key_ready_title(provider)}
          </h3>
          <p className="text-muted-foreground">
            {m.ai_key_ready_text(provider)}
          </p>
          <p className="text-muted-foreground">{m.ai_key_where(provider)}</p>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={onRemove}>
        <Trash2Icon data-icon="inline-start" />
        {m.ai_key_remove()}
      </Button>
    </section>
  );
}
