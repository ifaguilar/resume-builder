import { RotateCcwIcon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";

import { StatusPage } from "#/features/app-errors/components/status-page";
import { clearDemo } from "#/features/demo/clear-demo";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

function restart() {
  clearDemo();
  location.reload();
}

export function DemoErrorPage() {
  return (
    <StatusPage
      icon={TriangleAlertIcon}
      warning
      title={m.app_errors_error_title()}
      text={m.demo_error_text()}
    >
      <Button size="xl" onClick={() => location.reload()}>
        <RotateCwIcon data-icon="inline-start" />
        {m.app_errors_reload()}
      </Button>
      <Button size="xl" variant="outline" onClick={restart}>
        <RotateCcwIcon data-icon="inline-start" />
        {m.demo_restart()}
      </Button>
    </StatusPage>
  );
}
