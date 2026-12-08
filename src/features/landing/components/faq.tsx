import { ChevronDownIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Eyebrow,
  Reveal,
  SectionTitle,
  TextLink,
} from "#/features/landing/components/section-parts";
import {
  JSON_RESUME_NAME,
  JSON_RESUME_URL,
} from "#/features/landing/constants";
import { m } from "#/paraglide/messages.js";

function Question({
  question,
  open,
  children,
}: {
  question: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="group py-5" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
        {question}
        <ChevronDownIcon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">
        {children}
      </p>
    </details>
  );
}

export function Faq() {
  return (
    <section className="border-t bg-muted/40 dark:bg-neutral-900/40">
      <Reveal className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-24 lg:grid-cols-3 lg:gap-16 lg:py-32 2xl:max-w-7xl">
        <div>
          <Eyebrow>{m.landing_faq_eyebrow()}</Eyebrow>
          <SectionTitle>{m.landing_faq_title()}</SectionTitle>
        </div>
        <div className="divide-y border-y lg:col-span-2">
          <Question question={m.landing_faq_free_question()} open>
            {m.landing_faq_free_answer()}
          </Question>
          <Question question={m.landing_faq_storage_question()}>
            {m.landing_faq_storage_answer()}
          </Question>
          <Question question={m.landing_faq_ats_question()}>
            {m.landing_faq_ats_answer()}
          </Question>
          <Question question={m.landing_faq_devices_question()}>
            <TextLink
              text={m.landing_faq_devices_answer()}
              phrase={JSON_RESUME_NAME}
              href={JSON_RESUME_URL}
            />
          </Question>
          <Question question={m.landing_faq_ai_question()}>
            {m.landing_faq_ai_answer()}
          </Question>
        </div>
      </Reveal>
    </section>
  );
}
