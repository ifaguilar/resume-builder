import { Reveal } from "#/features/landing/components/section-parts";
import { StartButton } from "#/features/landing/components/start-actions";
import { m } from "#/paraglide/messages.js";
import { LOGOMARK_URL } from "#/shared/constants";

export function ClosingPanel() {
  return (
    <section className="mx-auto max-w-6xl px-3 py-16 sm:px-6 sm:py-24 2xl:max-w-7xl">
      <Reveal className="relative isolate overflow-hidden rounded-3xl bg-purple-50 px-6 py-16 text-center ring-1 ring-purple-100 sm:py-20 dark:bg-purple-950/40 dark:ring-purple-900/60">
        <div
          aria-hidden
          className="absolute -bottom-40 left-1/2 -z-10 size-128 -translate-x-1/2 rounded-full bg-purple-300/40 blur-3xl dark:bg-purple-700/20"
        />
        <img
          src={LOGOMARK_URL}
          alt=""
          className="mx-auto size-14 drop-shadow-lg"
        />
        <h2 className="mx-auto mt-8 max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {m.landing_closing_title()}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-lg text-pretty text-muted-foreground">
          {m.landing_closing_text()}
        </p>
        <div className="mt-10 grid gap-3 sm:flex sm:justify-center">
          <StartButton />
        </div>
      </Reveal>
    </section>
  );
}
