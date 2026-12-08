import { cn } from "cn";
import { CheckIcon, CircleCheckIcon, ScanTextIcon } from "lucide-react";

import {
  Eyebrow,
  Lead,
  Reveal,
  SectionTitle,
} from "#/features/landing/components/section-parts";
import { ATS_LINE_COUNT } from "#/features/landing/constants";
import { m } from "#/paraglide/messages.js";

const ATS_SNAPSHOTS = import.meta.glob<string>(
  "/tests/__snapshots__/ats/sample-resume-letter.txt",
  { query: "?raw", import: "default", eager: true },
);
const LINES = Object.values(ATS_SNAPSHOTS)
  .join("")
  .split(/\r?\n/)
  .slice(0, ATS_LINE_COUNT);

function isHeading(line: string, index: number): boolean {
  return index === 0 || (line === line.toUpperCase() && /\p{L}/u.test(line));
}

export function AtsBand() {
  const points = [
    m.landing_ats_point_text(),
    m.landing_ats_point_titles(),
    m.landing_ats_point_words(),
  ];
  return (
    <section className="border-y bg-muted/40 dark:bg-neutral-900/40">
      <Reveal className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-32 2xl:max-w-7xl">
        <div>
          <Eyebrow>{m.landing_ats_eyebrow()}</Eyebrow>
          <SectionTitle>{m.landing_ats_title()}</SectionTitle>
          <Lead className="mt-6">{m.landing_ats_text()}</Lead>
          <ul className="mt-8 grid gap-3">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <CircleCheckIcon
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-success"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div
          inert
          aria-hidden
          className="overflow-hidden rounded-xl border bg-card shadow-xl"
        >
          <div className="flex items-center gap-2 border-b px-4 py-3 text-sm">
            <ScanTextIcon className="size-4 text-muted-foreground" />
            <span className="font-medium">{m.landing_ats_extracted()}</span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success">
              <CheckIcon className="size-3" />
              {m.landing_ats_matches()}
            </span>
          </div>
          <div className="max-h-80 overflow-hidden mask-b-from-70% px-4 py-4 font-mono text-xs/relaxed text-muted-foreground">
            {LINES.map((line, index) => (
              <p
                key={`${String(index)}-${line}`}
                className={cn(
                  "truncate",
                  isHeading(line, index) && "text-foreground",
                )}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
