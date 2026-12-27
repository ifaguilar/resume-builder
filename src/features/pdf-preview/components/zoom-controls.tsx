import { MinusIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  FIT_ZOOM,
  zoomIn,
  zoomOut,
  zoomPercent,
} from "#/features/pdf-preview/zoom";
import type { Zoom } from "#/features/pdf-preview/zoom-level";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";

function StepButton({
  label,
  target,
  onZoomChange,
  children,
}: {
  label: string;
  target: number | undefined;
  onZoomChange: (zoom: Zoom) => void;
  children: ReactNode;
}) {
  return (
    <IconTooltip label={label}>
      <Button
        variant="ghost"
        size="icon"
        aria-disabled={target === undefined}
        className="aria-disabled:opacity-50"
        onClick={() => {
          if (target !== undefined) {
            onZoomChange(target);
          }
        }}
      >
        {children}
      </Button>
    </IconTooltip>
  );
}

export function ZoomControls({
  zoom,
  fit,
  onZoomChange,
}: {
  zoom: Zoom;
  fit: number;
  onZoomChange: (zoom: Zoom) => void;
}) {
  const percent = zoomPercent(zoom, fit);

  return (
    <div className="flex items-center rounded-xl bg-popover p-1 shadow-lg ring-1 ring-foreground/10">
      <StepButton
        label={m.preview_zoom_out()}
        target={zoomOut(zoom, fit)}
        onZoomChange={onZoomChange}
      >
        <MinusIcon />
      </StepButton>
      <IconTooltip label={m.preview_zoom_reset({ percent })}>
        <Button
          variant="ghost"
          className="min-w-14 px-2 tabular-nums"
          onClick={() => onZoomChange(FIT_ZOOM)}
        >
          {m.preview_zoom_percent({ percent })}
        </Button>
      </IconTooltip>
      <StepButton
        label={m.preview_zoom_in()}
        target={zoomIn(zoom, fit)}
        onZoomChange={onZoomChange}
      >
        <PlusIcon />
      </StepButton>
    </div>
  );
}
