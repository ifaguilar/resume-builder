import { getRouteApi, useLocation, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { removeAiKey, useAiProvider } from "#/features/ai/ai-key";
import { AiPage } from "#/features/ai/components/ai-page";
import { KeyForm } from "#/features/ai/components/key-form";
import { KeyReady } from "#/features/ai/components/key-ready";
import { NewTabLink } from "#/features/ai/components/new-tab-link";
import { ProviderField } from "#/features/ai/components/provider-field";
import { m } from "#/paraglide/messages.js";
import { DEMO_PATH, IMPORT_PATH } from "#/shared/constants";

const editorRoute = getRouteApi("/_editor");

export function AiSetupPage() {
  const saved = useAiProvider();
  const [chosen, setChosen] = useState(saved);
  const navigate = useNavigate();
  const search = editorRoute.useSearch();
  const forImport = useLocation({
    select: ({ state }) => state.forImport === true,
  });
  const readyRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function removeKey() {
    flushSync(() => {
      setChosen(saved);
      removeAiKey();
    });
    inputRef.current?.focus();
  }

  function continueWithKey() {
    if (!forImport) {
      readyRef.current?.focus();
      return;
    }
    void navigate({
      to: IMPORT_PATH,
      search,
      state: ({ fromEditor }) => ({ fromEditor }),
      replace: true,
    });
  }

  return (
    <AiPage title={m.ai_setup_title()} intro={m.ai_setup_intro()}>
      {saved ? (
        <KeyReady provider={saved} titleRef={readyRef} onRemove={removeKey} />
      ) : (
        <div className="flex flex-col gap-6">
          <ProviderField value={chosen} onChange={setChosen} />
          {chosen ? (
            <KeyForm
              key={chosen.id}
              provider={chosen}
              inputRef={inputRef}
              onSaved={continueWithKey}
            />
          ) : null}
          <div className="flex flex-col gap-1 border-t pt-6 text-sm">
            <p className="text-muted-foreground">{m.ai_demo_text()}</p>
            <NewTabLink href={DEMO_PATH}>{m.ai_demo_link()}</NewTabLink>
          </div>
        </div>
      )}
    </AiPage>
  );
}
