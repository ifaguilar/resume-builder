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
import {
  GET_KEY_URL,
  KEY_FIELD_ID,
  SPENDING_LIMIT_URL,
} from "#/features/ai/constants";
import type { KeyProblem } from "#/features/ai/key-problem";
import { DEMO_PATH } from "#/features/editor/constants";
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
  offline: m.ai_key_problem_offline,
  unavailable: m.ai_key_problem_unavailable,
  notKept: m.ai_key_problem_not_kept,
} as const satisfies Record<FormProblem, () => string>;

export function KeyForm({
  inputRef,
  onSaved,
}: {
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
    const result = await checkKey(key, request.signal);
    if (result === "cancelled") {
      return;
    }
    setChecking(false);
    if (result !== "valid") {
      setProblem(result);
      return;
    }
    if (flushSync(() => saveAiKey(key)) === "failed") {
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
          <FieldLabel htmlFor={KEY_FIELD_ID}>{m.ai_key_label()}</FieldLabel>
          <span className="text-sm">
            <NewTabLink href={GET_KEY_URL}>{m.ai_key_get()}</NewTabLink>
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
          {m.ai_key_where()}
        </p>
        <div id={problemId} role="alert" className="text-sm text-warning">
          {problem ? (
            <p className="flex gap-2">
              <TriangleAlertIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0"
              />
              {PROBLEM_TEXT[problem]()}
            </p>
          ) : null}
        </div>
      </Field>
      <aside className="flex flex-col gap-2 rounded-2xl border border-warning/30 bg-warning/5 p-4 text-sm">
        <p className="font-medium text-warning">{m.ai_billing_title()}</p>
        <p>{m.ai_billing_text()}</p>
        <p>{m.ai_billing_regions()}</p>
        <NewTabLink href={SPENDING_LIMIT_URL}>
          {m.ai_billing_limit()}
        </NewTabLink>
      </aside>
      <Button type="submit" size="lg" aria-disabled={checking}>
        {checking ? (
          <Loader2Icon data-icon="inline-start" className="animate-spin" />
        ) : null}
        {checking ? m.ai_key_checking() : m.ai_key_check()}
      </Button>
      <div className="flex flex-col gap-1 border-t pt-6 text-sm">
        <p className="text-muted-foreground">{m.ai_demo_text()}</p>
        <NewTabLink href={DEMO_PATH}>{m.ai_demo_link()}</NewTabLink>
      </div>
    </form>
  );
}
