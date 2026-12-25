import {
  DownloadIcon,
  FileTextIcon,
  LockIcon,
  SparklesIcon,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import type { TargetAndTransition, Transition } from "motion/react";
import * as motion from "motion/react-m";
import { useRef } from "react";

import { PDF_EXTENSION } from "#/features/export/constants";
import { formatPercent } from "#/features/resume-form/completeness-format";
import { ChecklistMark } from "#/features/resume-form/components/checklist-mark";
import { GainChip } from "#/features/resume-form/components/gain-chip";
import { CV_IMAGE_HEIGHT, CV_IMAGE_WIDTH } from "#/features/sample/constants";
import { cvImage } from "#/features/sample/cv-images";
import {
  DemoButton,
  StartButton,
} from "#/pages/landing/components/start-actions";
import {
  COUNT_DURATION_S,
  HERO_CARD_DELAY_S,
  HERO_CARD_OFFSET_PX,
  HERO_CARD_POP_SCALE,
  HERO_CARD_STAGGER_S,
  HERO_COMPLETENESS,
  HERO_CV_NAME,
  HERO_ENTER_S,
  HERO_GAIN,
  HERO_IMAGE_SIZES,
  HERO_POP_S,
  HERO_RISE_PX,
  REVEAL_EASE,
} from "#/pages/landing/constants";
import { sampleFileName } from "#/pages/landing/sample-file-name";
import {
  useCountedText,
  usePlayOnce,
} from "#/pages/landing/use-landing-motion";
import { m } from "#/paraglide/messages.js";
import { ICON_POP_SCALE } from "#/shared/constants";

const HERO_CV = cvImage(HERO_CV_NAME);

type Entrance = {
  initial: false | TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
};

type HeroEntrances = Record<"image" | "completeness" | "download", Entrance>;

function useHeroEntrances(): HeroEntrances {
  const reduced = useReducedMotion() ?? false;
  const from = (start: TargetAndTransition) => (reduced ? false : start);
  const pop = (delay: number): Entrance => ({
    initial: from({
      opacity: 0,
      scale: HERO_CARD_POP_SCALE,
      y: HERO_CARD_OFFSET_PX,
    }),
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { type: "spring", visualDuration: HERO_POP_S, delay },
  });
  return {
    image: {
      initial: from({ y: HERO_RISE_PX }),
      animate: { y: 0 },
      transition: { duration: HERO_ENTER_S, ease: REVEAL_EASE },
    },
    completeness: pop(HERO_CARD_DELAY_S),
    download: pop(HERO_CARD_DELAY_S + HERO_CARD_STAGGER_S),
  };
}

function CompletenessCard({ entrance }: { entrance: Entrance }) {
  const ref = useRef<HTMLDivElement>(null);
  const { started, reduced } = usePlayOnce(ref);
  const percent = useCountedText(
    0,
    HERO_COMPLETENESS,
    started,
    reduced,
    formatPercent,
  );
  return (
    <motion.div
      ref={ref}
      {...entrance}
      inert
      aria-hidden
      className="absolute top-10 -left-6 hidden w-64 rounded-xl border bg-card p-3 shadow-xl sm:block lg:top-16 lg:-left-12"
    >
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {m.form_completeness_label()}
        </span>
        <motion.span className="font-semibold tabular-nums">
          {percent}
        </motion.span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={reduced ? false : { width: "0%" }}
          animate={started ? { width: `${HERO_COMPLETENESS}%` } : undefined}
          transition={{ duration: COUNT_DURATION_S, ease: "easeOut" }}
          className="h-full rounded-full bg-success"
        />
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm">
        <li className="flex items-center gap-2 text-muted-foreground line-through">
          <ChecklistMark done />
          {m.form_suggest_job()}
        </li>
        <li className="flex items-center gap-2 text-muted-foreground line-through">
          <ChecklistMark done />
          {m.form_suggest_summary()}
        </li>
        <li className="flex items-center gap-2">
          <ChecklistMark done={false} />
          {m.form_suggest_skill()}
          <motion.span
            initial={reduced ? false : { scale: ICON_POP_SCALE, opacity: 0 }}
            animate={started ? { scale: 1, opacity: 1 } : undefined}
            transition={{ delay: COUNT_DURATION_S, type: "spring" }}
            className="ml-auto"
          >
            <GainChip points={HERO_GAIN} />
          </motion.span>
        </li>
      </ul>
    </motion.div>
  );
}

function DownloadCard({ entrance }: { entrance: Entrance }) {
  return (
    <motion.div
      {...entrance}
      inert
      aria-hidden
      className="absolute -right-4 bottom-10 hidden w-72 items-center gap-3 rounded-xl border bg-card p-3 shadow-xl sm:flex lg:-right-8 lg:bottom-20"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <FileTextIcon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">
          {m.export_pdf_button()}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {sampleFileName(PDF_EXTENSION)}
        </span>
      </span>
      <span className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <DownloadIcon className="size-4" />
      </span>
    </motion.div>
  );
}

export function Hero() {
  const entrance = useHeroEntrances();
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-purple-50 via-purple-50/40 to-transparent dark:from-purple-950/30 dark:via-purple-950/10"
      />
      <div
        aria-hidden
        className="absolute -top-48 left-1/2 -z-10 size-160 -translate-x-1/2 rounded-full bg-purple-300/30 blur-3xl dark:bg-purple-700/15"
      />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pt-16 pb-0 sm:pt-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-20 lg:pb-20 2xl:max-w-7xl">
        <div className="flex flex-col items-start">
          <span className="inline-flex h-7 items-center gap-1.5 rounded-4xl border border-border bg-background/60 px-3 text-sm font-medium text-muted-foreground">
            <SparklesIcon aria-hidden className="size-3.5 text-primary" />
            {m.landing_tag()}
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {m.landing_title()}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            {m.landing_intro()}
          </p>
          <div className="mt-10 grid w-full gap-3 sm:flex sm:w-auto">
            <StartButton />
            <DemoButton />
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <LockIcon aria-hidden className="size-4 shrink-0" />
            {m.landing_local_note()}
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative mx-auto max-h-96 w-full max-w-md overflow-hidden mask-b-from-60% sm:max-h-128 lg:max-h-none lg:overflow-visible lg:mask-none">
            <motion.img
              {...entrance.image}
              {...HERO_CV}
              sizes={HERO_IMAGE_SIZES}
              alt={m.landing_hero_alt()}
              width={CV_IMAGE_WIDTH}
              height={CV_IMAGE_HEIGHT}
              fetchPriority="high"
              className="w-full rounded-t-lg bg-white shadow-2xl ring-1 shadow-neutral-950/30 ring-neutral-950/10 lg:rounded-lg dark:shadow-black/60 dark:ring-white/10"
            />
          </div>
          <CompletenessCard entrance={entrance.completeness} />
          <DownloadCard entrance={entrance.download} />
        </div>
      </div>
    </section>
  );
}
