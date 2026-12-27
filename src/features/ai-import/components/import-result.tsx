import { CircleCheckIcon, FileUpIcon } from "lucide-react";

import type { ImportedCv } from "#/features/ai-import/import-cv";
import { importSummary } from "#/features/ai-import/import-summary";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";
import { Button } from "#/shared/components/ui/button";
import { useFocusOnMount } from "#/shared/lib/use-focus-on-mount";

export function ImportResult({
  imported,
  onStartOver,
}: {
  imported: ImportedCv;
  onStartOver: () => void;
}) {
  const titleRef = useFocusOnMount<HTMLHeadingElement>();
  const { name, sections, toCheck, notImported, scan } = importSummary(
    imported,
    getLocale(),
  );
  const rows = [
    ...sections,
    { title: m.ai_import_to_check(), count: toCheck },
    { title: m.ai_import_not_imported(), count: notImported },
  ];

  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-4 text-sm shadow-sm sm:p-6">
      <div className="flex gap-3">
        <CircleCheckIcon
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-success"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <h3
            ref={titleRef}
            tabIndex={-1}
            className="text-base font-semibold outline-none"
          >
            {m.ai_import_done()}
          </h3>
          <p className="text-muted-foreground">{m.ai_import_not_added()}</p>
        </div>
      </div>
      {name ? <p className="font-medium wrap-anywhere">{name}</p> : null}
      <dl className="flex w-full flex-col divide-y">
        {rows.map(({ title, count }) => (
          <div key={title} className="flex justify-between gap-4 py-2">
            <dt>{title}</dt>
            <dd className="tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>
      {scan ? <p className="text-pretty">{m.ai_import_scan()}</p> : null}
      <Button variant="outline" size="sm" onClick={onStartOver}>
        <FileUpIcon data-icon="inline-start" />
        {m.ai_import_choose_another()}
      </Button>
    </section>
  );
}
