import { cn } from "cn";
import { FilePenLineIcon, FileQuestionIcon } from "lucide-react";

import { StatusPage } from "#/features/app-errors/components/status-page";
import { EDITOR_PATH } from "#/features/app-errors/constants";
import { m } from "#/paraglide/messages.js";
import { buttonVariants } from "#/shared/components/ui/button";

export function NotFoundPage() {
  return (
    <StatusPage
      icon={FileQuestionIcon}
      title={m.app_errors_not_found_title()}
      text={m.app_errors_not_found_text()}
    >
      <a href={EDITOR_PATH} className={cn(buttonVariants({ size: "xl" }))}>
        <FilePenLineIcon data-icon="inline-start" />
        {m.app_errors_open_editor()}
      </a>
    </StatusPage>
  );
}
