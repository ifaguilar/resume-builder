import { getRouteApi, Navigate } from "@tanstack/react-router";
import { RotateCcwIcon } from "lucide-react";
import { useDropzone } from "react-dropzone";

import { FileBox } from "#/features/ai-import/components/file-box";
import { ImportProblemNotice } from "#/features/ai-import/components/import-problem-notice";
import { ImportResult } from "#/features/ai-import/components/import-result";
import { ReadingStatus } from "#/features/ai-import/components/reading-status";
import { FILE_ACCEPT } from "#/features/ai-import/constants";
import { NEXT_STEPS } from "#/features/ai-import/import-problem";
import type { NextStep } from "#/features/ai-import/import-problem";
import { useImportCv } from "#/features/ai-import/use-import-cv";
import { useAiProvider } from "#/features/ai/ai-key";
import { AiPage } from "#/features/ai/components/ai-page";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { AI_SETUP_PATH } from "#/shared/constants";
import { useFocusOnMount } from "#/shared/lib/use-focus-on-mount";

const editorRoute = getRouteApi("/_editor");

function CancelledFile({ file, onRead }: { file: File; onRead: () => void }) {
  const buttonRef = useFocusOnMount<HTMLButtonElement>();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm">
      <p className="min-w-0 wrap-anywhere">{file.name}</p>
      <Button ref={buttonRef} size="sm" onClick={onRead}>
        <RotateCcwIcon data-icon="inline-start" />
        {m.ai_import_read_again()}
      </Button>
    </div>
  );
}

function ImportSteps({ provider }: { provider: AiProvider }) {
  const { state, pick, read, cancel, startOver } = useImportCv();
  const dropzone = useDropzone({
    accept: FILE_ACCEPT,
    multiple: false,
    onDrop: (accepted, rejected) =>
      pick([...accepted, ...rejected.map(({ file }) => file)]),
  });
  const box = <FileBox provider={provider} dropzone={dropzone} />;

  switch (state.step) {
    case "reading": {
      const { file } = state;
      return (
        <ReadingStatus
          file={file}
          provider={provider}
          onCancel={() => cancel(file)}
        />
      );
    }
    case "done":
      return <ImportResult imported={state.imported} onStartOver={startOver} />;
    case "problem": {
      const steps: readonly NextStep[] = NEXT_STEPS[state.problem];
      return (
        <div className="flex flex-col gap-6">
          <ImportProblemNotice
            key={state.problem}
            problem={state.problem}
            file={state.file}
            provider={provider}
            onTryAgain={read}
          />
          {steps.includes("chooseFile") ? box : null}
        </div>
      );
    }
    default: {
      const { file } = state;
      return (
        <div className="flex flex-col gap-6">
          {file ? (
            <CancelledFile file={file} onRead={() => read(file)} />
          ) : null}
          {box}
        </div>
      );
    }
  }
}

export function ImportPage() {
  const provider = useAiProvider();
  const search = editorRoute.useSearch();

  if (!provider) {
    return (
      <Navigate
        to={AI_SETUP_PATH}
        search={search}
        state={(previous) => ({ ...previous, forImport: true })}
        replace
      />
    );
  }
  return (
    <AiPage title={m.ai_import_title()} intro={m.ai_import_intro(provider)}>
      <ImportSteps provider={provider} />
    </AiPage>
  );
}
