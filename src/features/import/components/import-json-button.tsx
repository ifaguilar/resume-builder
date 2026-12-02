import { Upload } from "lucide-react";

import { ImportJsonDialogs } from "#/features/import/components/import-json-dialogs";
import { useImportJson } from "#/features/import/use-import-json";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";

export function ImportJsonButton({
  form,
  imported,
  onImport,
}: {
  form: ResumeForm;
  imported: boolean;
  onImport: (draft: Draft) => void;
}) {
  const jsonImport = useImportJson({ form, imported, onImport });

  return (
    <>
      <Button variant="outline" size="sm" onClick={jsonImport.pick}>
        <StatusIcon status={jsonImport.status} icon={<Upload />} />
        {m.import_json_button()}
      </Button>
      <ImportJsonDialogs jsonImport={jsonImport} />
    </>
  );
}
