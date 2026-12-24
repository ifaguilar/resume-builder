import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import {
  getRouteApi,
  useLocation,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";

import { removeAiKey, useHasAiKey } from "#/features/ai/ai-key";
import { KeyForm } from "#/features/ai/components/key-form";
import { KeyReady } from "#/features/ai/components/key-ready";
import { EDITOR_PATH } from "#/features/editor/constants";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { ScrollArea } from "#/shared/components/ui/scroll-area";

const editorRoute = getRouteApi("/_editor");

export function ImportPage() {
  const hasKey = useHasAiKey();
  const router = useRouter();
  const navigate = useNavigate();
  const search = editorRoute.useSearch();
  const fromEditor = useLocation({
    select: ({ state }) => state.fromEditor === true,
  });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const readyRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function goBack() {
    if (fromEditor) {
      router.history.back();
      return;
    }
    void navigate({ to: EDITOR_PATH, search, replace: true });
  }

  function removeKey() {
    flushSync(removeAiKey);
    inputRef.current?.focus();
  }

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 border-b px-3 py-2 sm:px-6">
        <Button variant="ghost" size="sm" className="-ml-2" onClick={goBack}>
          <ArrowLeftIcon data-icon="inline-start" />
          {m.ai_import_back()}
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <ScrollAreaPrimitive.Content className="min-w-0! px-4 py-8 sm:px-6 sm:py-12">
          <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2
                ref={titleRef}
                tabIndex={-1}
                className="font-heading text-2xl font-semibold tracking-tight text-balance outline-none"
              >
                {m.ai_import_title()}
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                {m.ai_import_intro()}
              </p>
            </div>
            {hasKey ? (
              <KeyReady titleRef={readyRef} onRemove={removeKey} />
            ) : (
              <KeyForm
                inputRef={inputRef}
                onSaved={() => readyRef.current?.focus()}
              />
            )}
          </div>
        </ScrollAreaPrimitive.Content>
      </ScrollArea>
    </main>
  );
}
