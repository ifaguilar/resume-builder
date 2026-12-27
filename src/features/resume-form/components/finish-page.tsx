import {
  ArrowRightIcon,
  DownloadIcon,
  FileBracesIcon,
  PaletteIcon,
} from "lucide-react";
import { useId } from "react";
import type { ReactNode } from "react";

import { AddSectionCards } from "#/features/resume-form/components/add-section-cards";
import { useExportJson } from "#/features/resume-form/use-export-json";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type { OptionalSectionId } from "#/features/resume/constants";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";

function FinishGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <h3 id={titleId} className="font-semibold">
        {title}
      </h3>
      {children}
    </section>
  );
}

export function FinishPage({
  form,
  settings,
  onAdd,
  onOpenDesign,
}: {
  form: ResumeForm;
  settings: Settings;
  onAdd: (section: OptionalSectionId) => void;
  onOpenDesign: () => void;
}) {
  const { exportJson } = useExportJson(form, settings);
  const available = OPTIONAL_SECTION_IDS.filter(
    (id) => !settings.addedSections.includes(id),
  );

  return (
    <>
      {available.length === 0 ? null : (
        <FinishGroup title={m.form_add_title()}>
          <AddSectionCards available={available} onAdd={onAdd} />
        </FinishGroup>
      )}
      <FinishGroup title={m.form_finish_design_title()}>
        <ActionCard
          icon={PaletteIcon}
          title={m.editor_view_design()}
          description={m.form_finish_design_description()}
          actionIcon={<ArrowRightIcon aria-hidden />}
          onClick={onOpenDesign}
        />
      </FinishGroup>
      <FinishGroup title={m.form_finish_copy_title()}>
        <ActionCard
          icon={FileBracesIcon}
          title={m.export_json_button()}
          description={m.form_finish_json_description()}
          actionIcon={<DownloadIcon aria-hidden />}
          onClick={exportJson}
        />
      </FinishGroup>
    </>
  );
}
