import { Download } from "lucide-react";

import { useExportJson } from "#/features/export/use-export-json";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";

export function ExportJsonButton({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const { exportJson, status } = useExportJson(form, settings);

  return (
    <Button variant="outline" size="sm" onClick={exportJson}>
      <StatusIcon status={status} icon={<Download />} />
      {m.export_json_button()}
    </Button>
  );
}
