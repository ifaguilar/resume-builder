import { DownloadIcon, FileBracesIcon } from "lucide-react";
import { useId } from "react";

import { useExportJson } from "#/features/resume-form/use-export-json";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";

export function FinishPage({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const { exportJson } = useExportJson(form, settings);
  const copyId = useId();

  return (
    <section aria-labelledby={copyId} className="flex flex-col gap-3">
      <h3 id={copyId} className="font-semibold">
        {m.form_finish_copy_title()}
      </h3>
      <ActionCard
        icon={FileBracesIcon}
        title={m.export_json_button()}
        description={m.form_finish_json_description()}
        actionIcon={<DownloadIcon aria-hidden />}
        onClick={exportJson}
      />
    </section>
  );
}
