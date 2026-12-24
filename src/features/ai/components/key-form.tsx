import { cn } from "cn";
import {
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  TriangleAlertIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { RefObject, SubmitEvent } from "react";
import { flushSync } from "react-dom";

import { saveAiKey } from "#/features/ai/ai-key";
import { checkKey } from "#/features/ai/check-key";
import { NewTabLink } from "#/features/ai/components/new-tab-link";
import { ProviderNotice } from "#/features/ai/components/provider-notice";
import { KEY_FIELD_ID } from "#/features/ai/constants";
import type { KeyProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { providerOfKey } from "#/features/ai/providers/providers";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import { Field, FieldLabel } from "#/shared/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "#/shared/components/ui/input-group";

type FormProblem = KeyProblem | "missing" | "notKept";

const PROBLEM_TEXT = {
  missing: m.ai_key_problem_missing,
  wrong: m.ai_key_problem_wrong,
  inactive: m.ai_key_problem_inactive,
  noCredit: m.ai_key_problem_no_credit,
  noPermission: m.ai_key_problem_no_permission,
  browserBlocked: m.ai_key_problem_browser_blocked,
  noWorkspace: m.ai_key_problem_no_workspace,
  offline: m.ai_key_problem_offline,
  unavailable: m.ai_key_problem_unavailable,
  notKept: m.ai_key_problem_not_kept,
} as const satisfies Record<
  Exclude<FormProblem, "otherProvider">,
  (provider: AiProvider) => string
>;

function problemText(
  problem: FormProblem,
  provider: AiProvider,
  key: string,
): string {
  if (problem === "otherProvider") {
    const owner = providerOfKey(key) ?? provider;
    return m.ai_key_problem_other_provider({
      owner: owner.name,
      name: provider.name,
    });
  }
  return PROBLEM_TEXT[problem](provider);
}

export function KeyForm({
  provider,
  inputRef,
  onSaved,
}: {
  provider: AiProvider;
  inputRef: RefObject<HTMLInputElement | null>;
  onSaved: () => void;
}) {
  const [text, setText] = useState("");
  const [visible, setVisible] = useState(false);
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<FormProblem>();
  const checkRef = useRef<AbortController | null>(null);
  const whereId = useId();
  const problemId = useId();

  useEffect(() => () => checkRef.current?.abort(), []);

  async function check() {
    const key = text.trim();
    if (key === "") {
      setProblem("missing");
      inputRef.current?.focus();
      return;
    }
    const request = new AbortController();
    checkRef.current = request;
    setProblem(undefined);
    setChecking(true);
    const result = await checkKey(provider, key, request.signal);
    if (result === "cancelled") {
      return;
    }
    setChecking(false);
    if (result !== "valid") {
      setProblem(result);
      return;
    }
    if (flushSync(() => saveAiKey({ provider, key })) === "failed") {
      setProblem("notKept");
      return;
    }
    onSaved();
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checking) {
      void check();
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <Field>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldLabel htmlFor={KEY_FIELD_ID}>
            {m.ai_key_label(provider)}
          </FieldLabel>
          <span className="text-sm">
            <NewTabLink href={provider.keyUrl}>{m.ai_key_get()}</NewTabLink>
          </span>
        </div>
        <InputGroup>
          <InputGroupInput
            ref={inputRef}
            id={KEY_FIELD_ID}
            type="text"
            value={text}
            readOnly={checking}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby={problem ? `${whereId} ${problemId}` : whereId}
            className={cn(!visible && "concealed")}
            onChange={(event) => {
              setText(event.target.value);
              setProblem(undefined);
            }}
          />
          <InputGroupAddon align="inline-end">
            <IconTooltip label={visible ? m.ai_key_hide() : m.ai_key_show()}>
              <InputGroupButton
                size="icon-sm"
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </IconTooltip>
          </InputGroupAddon>
        </InputGroup>
        <p id={whereId} className="text-sm text-muted-foreground">
          {m.ai_key_where(provider)}
        </p>
        <div id={problemId} role="alert" className="text-sm text-warning">
          {problem ? (
            <p className="flex gap-2">
              <TriangleAlertIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0"
              />
              {problemText(problem, provider, text.trim())}
            </p>
          ) : null}
        </div>
      </Field>
      <ProviderNotice provider={provider} />
      <Button type="submit" size="lg" aria-disabled={checking}>
        {checking ? (
          <Loader2Icon data-icon="inline-start" className="animate-spin" />
        ) : null}
        {checking ? m.ai_key_checking() : m.ai_key_check()}
      </Button>
    </form>
  );
}
