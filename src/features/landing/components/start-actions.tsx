import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";

import { EDITOR_PATH } from "#/features/landing/constants";
import { hasStoredDraft } from "#/features/storage/has-draft";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import type { Notice } from "#/shared/components/notice-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "#/shared/components/ui/alert-dialog";
import { Button, buttonVariants } from "#/shared/components/ui/button";

export function StartButton() {
  const [hasDraft] = useState(hasStoredDraft);
  return (
    <a href={EDITOR_PATH} className={cn(buttonVariants({ size: "xl" }))}>
      {hasDraft ? m.landing_continue() : m.landing_start()}
      <ArrowRightIcon data-icon="inline-end" />
    </a>
  );
}

async function openSample(): Promise<boolean> {
  const { saveSampleDraft } = await import("#/features/sample/load-sample");
  if ((await saveSampleDraft()) !== "saved") {
    return false;
  }
  location.assign(EDITOR_PATH);
  return true;
}

export function SampleButton() {
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  function start() {
    void openSample().then((opened) => {
      if (!opened) {
        setNotice({
          title: m.landing_sample_failed_title(),
          message: m.editor_save_failed(),
        });
      }
    });
  }

  return (
    <>
      <Button
        size="xl"
        variant="outline"
        onClick={() => {
          if (hasStoredDraft()) {
            setConfirming(true);
          } else {
            start();
          }
        }}
      >
        {m.landing_try_sample()}
      </Button>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.landing_sample_title()}</AlertDialogTitle>
            <AlertDialogDescription>
              {m.landing_sample_description()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            <DestructiveAction
              onClick={() => {
                setConfirming(false);
                start();
              }}
            >
              {m.import_replace_confirm()}
            </DestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <NoticeDialog notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
