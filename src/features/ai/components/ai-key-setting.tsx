import { SparklesIcon, Trash2Icon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { removeAiKey, useAiProvider } from "#/features/ai/ai-key";
import type { AiProvider } from "#/features/ai/providers/provider";
import { useCloseSettings } from "#/features/settings/close-settings";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function AiKeySetting({
  onSetUp,
}: {
  onSetUp: (() => void) | undefined;
}) {
  const saved = useAiProvider();
  const closeSettings = useCloseSettings();
  const [removed, setRemoved] = useState<AiProvider>();
  const provider = saved ?? removed;
  const removedRef = useRef<HTMLParagraphElement>(null);
  const titleId = useId();

  function remove() {
    flushSync(() => {
      setRemoved(saved);
      removeAiKey();
    });
    removedRef.current?.focus();
  }

  if (!provider && !onSetUp) {
    return null;
  }

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col items-start gap-1.5"
    >
      <h3 id={titleId} className="text-xs font-medium text-muted-foreground">
        {provider ? m.ai_key_label(provider) : m.ai_setting_title()}
      </h3>
      {saved ? (
        <Button variant="outline" size="sm" onClick={remove}>
          <Trash2Icon data-icon="inline-start" />
          {m.ai_key_remove()}
        </Button>
      ) : (
        <>
          {removed ? (
            <p ref={removedRef} tabIndex={-1} className="text-sm outline-none">
              {m.ai_key_removed()}
            </p>
          ) : null}
          {onSetUp ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                closeSettings();
                onSetUp();
              }}
            >
              <SparklesIcon data-icon="inline-start" />
              {m.ai_setup_title()}
            </Button>
          ) : null}
        </>
      )}
    </section>
  );
}
