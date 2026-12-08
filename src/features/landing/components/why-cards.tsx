import {
  CheckIcon,
  CloudOffIcon,
  DownloadIcon,
  FileBracesIcon,
  MonitorIcon,
} from "lucide-react";

import { JSON_EXTENSION } from "#/features/export/constants";
import {
  CardText,
  Eyebrow,
  FeatureCard,
  Illustration,
  Reveal,
  SectionTitle,
  TextLink,
} from "#/features/landing/components/section-parts";
import {
  JSON_RESUME_NAME,
  JSON_RESUME_URL,
  SAMPLE_HEADLINE,
  SAMPLE_NAME,
  SPLIT_WORD,
  WHOLE_WORD,
} from "#/features/landing/constants";
import { sampleFileName } from "#/features/landing/sample-file-name";
import { m } from "#/paraglide/messages.js";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";

function StorageList() {
  return (
    <Illustration className="flex h-44 items-center px-4 sm:px-6">
      <ul className="w-full divide-y rounded-xl border bg-card text-sm">
        <li className="flex items-center gap-3 px-4 py-2.5 whitespace-nowrap">
          <MonitorIcon className="size-4 text-muted-foreground" />
          <span className="font-medium">{m.landing_why_browser()}</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success">
            <CheckIcon className="size-3" />
            {m.landing_why_saved()}
          </span>
        </li>
        <li className="flex items-center gap-3 px-4 py-2.5 whitespace-nowrap">
          <DownloadIcon className="size-4 text-muted-foreground" />
          <span className="font-medium">{m.landing_why_files()}</span>
          <span className="ml-auto text-xs text-muted-foreground">
            {m.landing_why_on_export()}
          </span>
        </li>
        <li className="flex items-center gap-3 px-4 py-2.5 whitespace-nowrap">
          <CloudOffIcon className="size-4 text-muted-foreground" />
          <span className="font-medium">{m.landing_why_servers()}</span>
          <span className="ml-auto text-xs text-muted-foreground">
            {m.landing_why_never()}
          </span>
        </li>
      </ul>
    </Illustration>
  );
}

function SplitWords() {
  return (
    <Illustration className="flex h-44 flex-col justify-center gap-3 px-4 sm:px-6">
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
        <span className="font-mono text-sm text-muted-foreground line-through decoration-muted-foreground/60">
          {SPLIT_WORD}
        </span>
        <span className="text-xs text-muted-foreground">
          {m.landing_why_many_pdfs()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-success/30 bg-success/5 px-4 py-3">
        <span className="flex items-center gap-2 font-mono text-sm">
          <CheckIcon className="size-4 text-success" />
          {WHOLE_WORD}
        </span>
        <span className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
          <img src={LOGOMARK_URL} alt="" className="size-4" />
          {APP_NAME}
        </span>
      </div>
    </Illustration>
  );
}

function JsonSnippet() {
  return (
    <Illustration className="flex h-44 items-center px-4 sm:px-6">
      <div className="w-full overflow-hidden rounded-xl border bg-card">
        <div className="flex items-center gap-2 border-b px-3 py-2 text-xs text-muted-foreground">
          <FileBracesIcon className="size-3.5" />
          {sampleFileName(JSON_EXTENSION)}
        </div>
        <pre className="px-3 py-2 font-mono text-xs/relaxed text-muted-foreground">
          <span className="text-primary">"basics"</span>
          {": {\n  "}
          <span className="text-primary">"name"</span>
          {": "}
          <span className="text-foreground">{`"${SAMPLE_NAME}"`}</span>
          {",\n  "}
          <span className="text-primary">"label"</span>
          {": "}
          <span className="text-foreground">{`"${SAMPLE_HEADLINE}"`}</span>
        </pre>
      </div>
    </Illustration>
  );
}

export function WhyCards() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:py-32 2xl:max-w-7xl">
      <Reveal>
        <Eyebrow>{m.landing_why_eyebrow()}</Eyebrow>
        <SectionTitle className="max-w-2xl">
          {m.landing_why_title()}
        </SectionTitle>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          <FeatureCard>
            <StorageList />
            <CardText title={m.landing_why_private_title()}>
              {m.landing_why_private_text()}
            </CardText>
          </FeatureCard>
          <FeatureCard>
            <SplitWords />
            <CardText title={m.landing_why_ats_title()}>
              {m.landing_why_ats_text()}
            </CardText>
          </FeatureCard>
          <FeatureCard>
            <JsonSnippet />
            <CardText title={m.landing_why_file_title()}>
              <TextLink
                text={m.landing_why_file_text()}
                phrase={JSON_RESUME_NAME}
                href={JSON_RESUME_URL}
              />
            </CardText>
          </FeatureCard>
        </div>
      </Reveal>
    </section>
  );
}
