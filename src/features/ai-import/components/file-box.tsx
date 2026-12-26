import { cn } from "cn";
import { FileUpIcon } from "lucide-react";
import { useId, useState } from "react";

import {
  FILE_ACCEPT,
  MAX_PDF_MEGABYTES,
  MAX_PDF_PAGES,
} from "#/features/ai-import/constants";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

export function FileBox({
  provider,
  onPick,
}: {
  provider: AiProvider;
  onPick: (files: FileList | null) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          "relative flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center text-sm transition-colors hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          dragging && "border-primary bg-muted/50",
        )}
      >
        <FileUpIcon aria-hidden className="size-8 text-muted-foreground" />
        <label htmlFor={inputId} className="text-base font-medium">
          {m.ai_import_choose()}
        </label>
        <p className="hidden text-muted-foreground sm:block">
          {m.ai_import_drop()}
        </p>
        <p id={hintId} className="text-muted-foreground">
          {m.ai_import_limits({
            megabytes: MAX_PDF_MEGABYTES,
            pages: MAX_PDF_PAGES,
          })}
        </p>
        <input
          id={inputId}
          type="file"
          accept={FILE_ACCEPT}
          title=""
          aria-describedby={hintId}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onDragEnter={() => setDragging(true)}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            setDragging(false);
            if (event.dataTransfer.files.length > 1) {
              event.preventDefault();
              onPick(event.dataTransfer.files);
            }
          }}
          onChange={(event) => {
            onPick(event.target.files);
            event.target.value = "";
          }}
        />
      </div>
      <p className="text-sm text-pretty text-muted-foreground">
        {m.ai_import_where(provider)}
      </p>
    </div>
  );
}
