import { use } from "react";

import { JSON_EXTENSION, JSON_MIME_TYPE } from "#/features/export/constants";
import { downloadFile } from "#/features/export/download";
import { downloadName } from "#/features/export/file-name";
import { toJson } from "#/features/export/json-export";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";

export function useExportJson(form: ResumeForm, settings: Settings) {
  const announce = use(AnnounceContext);

  function exportJson() {
    const resume = form.state.values;
    downloadFile(
      new Blob([toJson(resume, settings)], { type: JSON_MIME_TYPE }),
      downloadName(resume, settings, JSON_EXTENSION),
    );
    announce(m.export_json_done());
  }

  return { exportJson };
}
