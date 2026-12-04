import { use } from "react";

import { JSON_FILE_NAME, JSON_MIME_TYPE } from "#/features/export/constants";
import { downloadFile } from "#/features/export/download";
import { toJson } from "#/features/export/json-export";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";

export function useExportJson(form: ResumeForm, settings: Settings) {
  const announce = use(AnnounceContext);

  function exportJson() {
    const json = toJson(form.state.values, settings);
    downloadFile(new Blob([json], { type: JSON_MIME_TYPE }), JSON_FILE_NAME);
    announce(m.export_json_done());
  }

  return { exportJson };
}
