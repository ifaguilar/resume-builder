import { LockIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";

import { EditorPicture } from "#/pages/landing/components/editor-picture";
import {
  DemoButton,
  StartButton,
} from "#/pages/landing/components/start-actions";
import {
  HERO_ENTER_S,
  HERO_RISE_PX,
  REVEAL_EASE,
} from "#/pages/landing/constants";
import { m } from "#/paraglide/messages.js";

export function Hero() {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="-mt-14 overflow-hidden bg-glow-top pt-14">
      <div className="mx-auto max-w-6xl px-6 pt-14 sm:pt-20 lg:pt-24 2xl:max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-5 lg:items-end lg:gap-16">
          <div className="lg:col-span-3">
            <p className="text-sm font-medium text-foreground/75">
              {m.landing_tag()}
            </p>
            <h1 className="mt-4 text-4xl leading-none font-semibold tracking-tighter text-balance sm:text-6xl sm:leading-none lg:text-7xl lg:leading-none">
              {m.landing_title()}
            </h1>
          </div>
          <div className="flex flex-col items-start lg:col-span-2">
            <p className="max-w-xl text-lg text-pretty text-foreground/75">
              {m.landing_intro()}
            </p>
            <div className="mt-6 grid w-full gap-3 sm:flex sm:flex-wrap">
              <StartButton />
              <DemoButton />
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <LockIcon aria-hidden className="size-4 shrink-0" />
              {m.landing_local_note()}
            </p>
          </div>
        </div>
        <motion.div
          initial={reduced ? false : { y: HERO_RISE_PX }}
          animate={{ y: 0 }}
          transition={{ duration: HERO_ENTER_S, ease: REVEAL_EASE }}
          className="mt-14 max-h-160 overflow-hidden rounded-t-3xl border-t border-white/60 bg-white/35 p-2 pb-0 shadow-2xl max-sm:mx-auto max-sm:max-h-120 max-sm:max-w-sm lg:mt-16 2xl:max-h-180 dark:border-white/25 dark:bg-white/12"
        >
          <div className="overflow-hidden rounded-t-2xl">
            <EditorPicture />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
