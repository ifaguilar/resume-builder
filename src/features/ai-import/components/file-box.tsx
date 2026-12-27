import { cn } from "cn";
import { FileUpIcon } from "lucide-react";
import { useId } from "react";
import type { DropzoneState } from "react-dropzone";

import {
  MAX_PDF_MEGABYTES,
  MAX_PDF_PAGES,
} from "#/features/ai-import/constants";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

export function FileBox({
  provider,
  dropzone,
}: {
  provider: AiProvider;
  dropzone: DropzoneState;
}) {
  const { getRootProps, getInputProps, isDragActive } = dropzone;
  const titleId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-col gap-3">
      <div
        {...getRootProps({
          role: "button",
          "aria-labelledby": titleId,
          "aria-describedby": hintId,
          className: cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-input bg-card px-4 py-10 text-center text-sm transition-colors outline-none hover:border-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            isDragActive && "border-primary bg-selected",
          ),
        })}
      >
        <input {...getInputProps({ className: "hidden", style: undefined })} />
        <FileUpIcon aria-hidden className="size-8 text-primary" />
        <p id={titleId} className="text-base font-semibold">
          {m.ai_import_choose()}
        </p>
        <p className="hidden text-muted-foreground sm:block">
          {m.ai_import_drop()}
        </p>
        <p id={hintId} className="text-muted-foreground">
          {m.ai_import_limits({
            megabytes: MAX_PDF_MEGABYTES,
            pages: MAX_PDF_PAGES,
          })}
        </p>
      </div>
      <p className="text-sm text-pretty text-muted-foreground">
        {m.ai_import_where(provider)}
      </p>
    </div>
  );
}
