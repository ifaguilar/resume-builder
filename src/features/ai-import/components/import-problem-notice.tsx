import { KeyRoundIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";

import {
  IMPORT_PROBLEM_TEXTS,
  NEXT_STEPS,
} from "#/features/ai-import/import-problem";
import type {
  NextStep,
  ShownProblem,
} from "#/features/ai-import/import-problem";
import { removeAiKey } from "#/features/ai/ai-key";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { useFocusOnMount } from "#/shared/lib/use-focus-on-mount";

export function ImportProblemNotice({
  problem,
  file,
  provider,
  onTryAgain,
}: {
  problem: ShownProblem;
  file: File | undefined;
  provider: AiProvider;
  onTryAgain: (file: File) => void;
}) {
  const textRef = useFocusOnMount<HTMLParagraphElement>();
  const steps: readonly NextStep[] = NEXT_STEPS[problem];
  const canTryAgain = file !== undefined && steps.includes("tryAgain");
  const canChangeKey = steps.includes("changeKey");

  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border border-warning/30 bg-warning/5 p-4 text-sm">
      <div className="flex gap-2">
        <TriangleAlertIcon
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-warning"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p
            ref={textRef}
            tabIndex={-1}
            className="text-pretty text-warning outline-none"
          >
            {IMPORT_PROBLEM_TEXTS[problem](provider)}
          </p>
          {file ? (
            <p className="wrap-anywhere text-muted-foreground">{file.name}</p>
          ) : null}
        </div>
      </div>
      {canTryAgain || canChangeKey ? (
        <div className="flex flex-wrap gap-2">
          {canTryAgain ? (
            <Button size="sm" onClick={() => onTryAgain(file)}>
              <RotateCcwIcon data-icon="inline-start" />
              {m.ai_import_try_again()}
            </Button>
          ) : null}
          {canChangeKey ? (
            <Button variant="outline" size="sm" onClick={removeAiKey}>
              <KeyRoundIcon data-icon="inline-start" />
              {m.ai_import_change_key()}
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
