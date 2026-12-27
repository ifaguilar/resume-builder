import { Popover } from "@base-ui/react/popover";
import { useNavigate } from "@tanstack/react-router";
import { XIcon } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { TourSpotlight } from "#/pages/demo/components/tour-spotlight";
import { litBox } from "#/pages/demo/tour-shape";
import type { Box, Size } from "#/pages/demo/tour-shape";
import { tourSteps } from "#/pages/demo/tour-steps";
import type { TourStep, TourStepId } from "#/pages/demo/tour-steps";
import { visibleElement, whenSettled } from "#/pages/demo/when-settled";
import { DESKTOP_QUERY } from "#/pages/editor/constants";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import { ESCAPE_KEY } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const TOUR_TEXT = {
  edit: { title: m.demo_tour_edit_title, text: m.demo_tour_edit_text },
  score: { title: m.demo_tour_score_title, text: m.demo_tour_score_text },
  preview: { title: m.demo_tour_preview_title, text: m.demo_tour_preview_text },
  design: {
    title: m.demo_tour_design_title,
    text: m.demo_tour_design_text,
  },
  finish: { title: m.demo_tour_finish_title, text: m.demo_tour_finish_text },
} as const satisfies Record<
  TourStepId,
  { title: () => string; text: () => string }
>;

const LIT_PADDING_PX = 6;
const POPOVER_GAP_PX = 12;
const POPOVER_INSIDE_GAP_PX = 80;
const FOCUSABLE =
  'a[href], button, input, select, textarea, [contenteditable="true"], [tabindex]';
const SCROLL_AREA = '[data-slot="scroll-area"]';
const FOCUS_GUARD = "data-base-ui-focus-guard";

type Shown = { index: number; target: HTMLElement };
type Shape = { target: Box; alsoLit: Box | undefined; size: Size };

function measure(target: HTMLElement, { alsoLit }: TourStep): Shape {
  const size = { width: window.innerWidth, height: window.innerHeight };
  const page = { left: 0, top: 0, right: size.width, bottom: size.height };
  const scrollArea = target.closest(SCROLL_AREA)?.getBoundingClientRect();
  const other = alsoLit ? visibleElement(alsoLit) : undefined;
  return {
    target: litBox(
      target.getBoundingClientRect(),
      LIT_PADDING_PX,
      scrollArea ?? page,
    ),
    alsoLit: other && litBox(other.getBoundingClientRect(), 0, page),
    size,
  };
}

function anchorOf({ target }: Shape, inside: boolean) {
  const { left, right, bottom } = target;
  const top = inside ? bottom : target.top;
  return {
    getBoundingClientRect: () =>
      new DOMRect(left, top, right - left, bottom - top),
  };
}

function focusablesIn(target: HTMLElement): HTMLElement[] {
  return [...target.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(":disabled") &&
      element.checkVisibility() &&
      element.closest("[inert]") === null,
  );
}

export function Tour({
  onEnd,
  onLeave,
}: {
  onEnd: () => void;
  onLeave: () => void;
}) {
  const steps = tourSteps(useMediaQuery(DESKTOP_QUERY));
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState<Shown>();
  const [shape, setShape] = useState<Shape>();
  const popupRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const moving = useRef(true);
  const wanted = steps[index];
  const step = shown && steps[shown.index];
  const end = useEffectEvent(onEnd);
  const leave = useEffectEvent(onLeave);

  useEffect(() => {
    if (!wanted) {
      return undefined;
    }
    moving.current = true;
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, view: wanted.view, step: wanted.step }),
      replace: true,
    });
    return whenSettled(wanted.target, (target) => {
      if (!target) {
        end();
        return;
      }
      target.scrollIntoView({ block: "nearest" });
      setShown({ index, target });
    });
  }, [index, navigate, wanted]);

  useEffect(() => {
    if (!shown || !step) {
      return undefined;
    }
    let last = "";
    let frame = 0;
    function follow(target: HTMLElement, current: TourStep) {
      if (target.checkVisibility()) {
        const next = measure(target, current);
        const key = JSON.stringify(next);
        if (key !== last) {
          last = key;
          setShape(next);
        }
      }
      frame = requestAnimationFrame(() => follow(target, current));
    }
    follow(shown.target, step);
    nextRef.current?.focus({ preventScroll: true });
    moving.current = false;
    return () => cancelAnimationFrame(frame);
  }, [shown, step]);

  useEffect(() => {
    if (!shown || !step) {
      return undefined;
    }
    const { target } = shown;
    const { alsoLit } = step;

    function moveFocus(event: KeyboardEvent) {
      const stops = [
        ...(popupRef.current?.querySelectorAll<HTMLElement>("button") ?? []),
        ...focusablesIn(target),
      ];
      const current = stops.findIndex(
        (stop) => stop === document.activeElement,
      );
      const next = event.shiftKey ? current - 1 : current + 1;
      stops.at(next < stops.length ? next : 0)?.focus();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.isComposing ||
        (event.key !== ESCAPE_KEY && event.key !== "Tab")
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.key === ESCAPE_KEY) {
        end();
        return;
      }
      moveFocus(event);
    }

    function onFocusIn({ target: focused }: FocusEvent) {
      if (
        moving.current ||
        !(focused instanceof Element) ||
        focused.hasAttribute(FOCUS_GUARD) ||
        popupRef.current?.contains(focused) ||
        target.contains(focused) ||
        focused.contains(target) ||
        (alsoLit && focused.closest(alsoLit))
      ) {
        return;
      }
      leave();
    }

    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [shown, step]);

  if (!shown || !step || !shape) {
    return null;
  }

  const inside = step.popoverInside === true;
  const { title, text } = TOUR_TEXT[step.id];
  const isLast = shown.index === steps.length - 1;

  return (
    <Popover.Root open>
      <Popover.Portal>
        <TourSpotlight {...shape} />
        <Popover.Positioner
          anchor={anchorOf(shape, inside)}
          side={step.side}
          sideOffset={inside ? POPOVER_INSIDE_GAP_PX : POPOVER_GAP_PX}
          collisionPadding={POPOVER_GAP_PX}
          className="isolate z-50"
        >
          <Popover.Popup
            ref={popupRef}
            initialFocus={nextRef}
            finalFocus={false}
            className="flex w-80 max-w-(--available-width) flex-col gap-4 rounded-2xl bg-popover p-4 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/5 outline-hidden"
          >
            <div aria-live="polite" className="flex flex-col gap-1 pr-8">
              <Popover.Title className="text-base font-semibold">
                {title()}
              </Popover.Title>
              <Popover.Description className="text-muted-foreground">
                {text()}
              </Popover.Description>
            </div>
            <IconTooltip label={m.demo_tour_end()}>
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-3 right-3"
                onClick={onEnd}
              >
                <XIcon />
              </Button>
            </IconTooltip>
            <div className="flex items-center gap-2">
              <span className="flex-1 text-muted-foreground tabular-nums">
                {m.form_step_count({
                  current: shown.index + 1,
                  total: steps.length,
                })}
              </span>
              {shown.index > 0 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIndex(shown.index - 1)}
                >
                  {m.form_step_back()}
                </Button>
              ) : null}
              <Button
                ref={nextRef}
                size="sm"
                onClick={isLast ? onEnd : () => setIndex(shown.index + 1)}
              >
                {isLast ? m.demo_tour_done() : m.form_step_next_short()}
              </Button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
