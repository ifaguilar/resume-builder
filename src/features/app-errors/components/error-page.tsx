import type { ErrorComponentProps } from "@tanstack/react-router";
import { DownloadIcon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { StatusPage } from "#/features/app-errors/components/status-page";
import { draftFile } from "#/features/app-errors/download-draft";
import { JSON_EXTENSION } from "#/features/export/constants";
import { downloadFile } from "#/features/export/download";
import { downloadName } from "#/features/export/file-name";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function ErrorPage(_props: ErrorComponentProps) {
  const [draft, setDraft] = useState<Draft>();

  useEffect(() => {
    let active = true;
    void import("#/features/storage/storage")
      .then(({ storage }) => storage.loadDraft())
      .then((stored) => {
        if (active) {
          setDraft(stored);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <StatusPage
      icon={TriangleAlertIcon}
      warning
      title={m.app_errors_error_title()}
      text={
        draft ? m.app_errors_error_text() : m.app_errors_error_text_no_draft()
      }
    >
      <Button size="xl" onClick={() => location.reload()}>
        <RotateCwIcon data-icon="inline-start" />
        {m.app_errors_reload()}
      </Button>
      {draft && (
        <Button
          size="xl"
          variant="outline"
          onClick={() =>
            downloadFile(
              draftFile(draft),
              downloadName(draft.resume, draft.settings, JSON_EXTENSION),
            )
          }
        >
          <DownloadIcon data-icon="inline-start" />
          {m.app_errors_download()}
        </Button>
      )}
    </StatusPage>
  );
}
