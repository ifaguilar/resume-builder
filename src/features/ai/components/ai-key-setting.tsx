import { Trash2Icon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { removeAiKey, useHasAiKey } from "#/features/ai/ai-key";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function AiKeySetting() {
  const hasKey = useHasAiKey();
  const [removed, setRemoved] = useState(false);
  const removedRef = useRef<HTMLParagraphElement>(null);
  const titleId = useId();

  function remove() {
    flushSync(() => {
      setRemoved(true);
      removeAiKey();
    });
    removedRef.current?.focus();
  }

  if (!hasKey && !removed) {
    return null;
  }

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col items-start gap-1.5"
    >
      <h3 id={titleId} className="text-xs font-medium text-muted-foreground">
        {m.ai_key_label()}
      </h3>
      {hasKey ? (
        <Button variant="outline" size="sm" onClick={remove}>
          <Trash2Icon data-icon="inline-start" />
          {m.ai_key_remove()}
        </Button>
      ) : (
        <p ref={removedRef} tabIndex={-1} className="text-sm outline-none">
          {m.ai_key_removed()}
        </p>
      )}
    </section>
  );
}
