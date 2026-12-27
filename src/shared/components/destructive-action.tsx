import type { ComponentProps } from "react";

import { AlertDialogAction } from "#/shared/components/ui/alert-dialog";

export function DestructiveAction(
  props: ComponentProps<typeof AlertDialogAction>,
) {
  return <AlertDialogAction variant="destructive" {...props} />;
}
