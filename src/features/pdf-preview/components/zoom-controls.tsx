import { MinusIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

import { PillButton } from "#/features/pdf-preview/components/pill-button";
import {
  FIT_ZOOM,
  zoomIn,
  zoomOut,
  zoomPercent,
} from "#/features/pdf-preview/zoom";
import type { Zoom } from "#/features/pdf-preview/zoom-level";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";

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
      <PillButton
        size="icon-sm"
        aria-disabled={target === undefined}
        className="aria-disabled:opacity-50"
        onClick={() => {
          if (target !== undefined) {
            onZoomChange(target);
          }
        }}
      >
        {children}
      </PillButton>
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
    <div className="flex items-center rounded-full border bg-background p-1 shadow-lg">
      <StepButton
        label={m.preview_zoom_out()}
        target={zoomOut(zoom, fit)}
        onZoomChange={onZoomChange}
      >
        <MinusIcon />
      </StepButton>
      <IconTooltip label={m.preview_zoom_reset({ percent })}>
        <PillButton
          size="sm"
          className="px-2 tabular-nums"
          onClick={() => onZoomChange(FIT_ZOOM)}
        >
          {m.preview_zoom_percent({ percent })}
        </PillButton>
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
