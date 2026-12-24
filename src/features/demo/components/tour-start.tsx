import { CompassIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { ComponentType } from "react";

import { markTourSeen, tourSeen } from "#/features/demo/tour-seen";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

type TourComponent = ComponentType<{ onEnd: () => void; onLeave: () => void }>;

function TourCard({
  onStart,
  onSkip,
}: {
  onStart: () => void;
  onSkip: () => void;
}) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="fixed inset-x-3 bottom-18 z-40 flex flex-col gap-4 rounded-2xl bg-popover p-4 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/10 sm:right-6 sm:left-auto sm:w-80 lg:bottom-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="text-base font-semibold">
          {m.demo_tour_card_title()}
        </h2>
        <p className="text-muted-foreground">{m.demo_tour_card_text()}</p>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onSkip}>
          {m.demo_tour_card_skip()}
        </Button>
        <Button size="sm" onClick={onStart}>
          {m.demo_tour_start()}
        </Button>
      </div>
    </section>
  );
}

export function TourStart() {
  const [offered, setOffered] = useState(() => !tourSeen());
  const [Tour, setTour] = useState<TourComponent>();
  const buttonRef = useRef<HTMLButtonElement>(null);

  function dismiss() {
    markTourSeen();
    setOffered(false);
    buttonRef.current?.focus();
  }

  async function start() {
    dismiss();
    try {
      const loaded = await import("#/features/demo/components/tour");
      setTour(() => loaded.Tour);
    } catch {
      return;
    }
  }

  function leave() {
    setTour(undefined);
  }

  function end() {
    leave();
    buttonRef.current?.focus();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => void start()}
        className="flex shrink-0 items-center gap-1 rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CompassIcon aria-hidden className="size-4" />
        <span className="lg:hidden">{m.demo_tour_start_short()}</span>
        <span className="hidden lg:inline">{m.demo_tour_start()}</span>
      </button>
      {offered ? (
        <TourCard onStart={() => void start()} onSkip={dismiss} />
      ) : null}
      {Tour ? <Tour onEnd={end} onLeave={leave} /> : null}
    </>
  );
}
