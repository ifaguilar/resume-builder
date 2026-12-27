import { cn } from "cn";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";

import { CV_IMAGE_HEIGHT, CV_IMAGE_WIDTH } from "#/features/sample/constants";
import { cvImage } from "#/features/sample/cv-images";
import type { CvImageName } from "#/features/sample/cv-images";
import { Reveal } from "#/pages/landing/components/section-parts";
import {
  DemoButton,
  StartButton,
} from "#/pages/landing/components/start-actions";
import {
  FAN_IMAGE_SIZES,
  FAN_RISE,
  FAN_RISE_S,
  FAN_SPREAD_S,
  FAN_STAGGER_S,
  REVEAL_EASE,
  VIEW_AMOUNT,
} from "#/pages/landing/constants";
import { m } from "#/paraglide/messages.js";

const PAGES: {
  name: CvImageName;
  className: string;
  spread: { x: number; y: number };
}[] = [
  {
    name: "cv-es-teal",
    className: "top-20 left-0 sm:top-28",
    spread: { x: -14, y: 4 },
  },
  {
    name: "cv-en",
    className: "top-10 left-1/5 sm:top-14",
    spread: { x: 0, y: 0 },
  },
  {
    name: "cv-en-classic",
    className: "top-0 left-2/5",
    spread: { x: 8, y: -8 },
  },
];

function CvFan() {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      aria-hidden
      initial={reduced ? false : "low"}
      whileInView="up"
      whileHover={reduced ? undefined : "spread"}
      viewport={{ once: true, amount: VIEW_AMOUNT }}
      className="relative h-56 sm:h-96 lg:h-auto lg:min-h-96"
    >
      {PAGES.map(({ name, className, spread }, index) => (
        <motion.img
          key={name}
          {...cvImage(name)}
          sizes={FAN_IMAGE_SIZES}
          alt=""
          width={CV_IMAGE_WIDTH}
          height={CV_IMAGE_HEIGHT}
          loading="lazy"
          decoding="async"
          variants={{
            low: { y: FAN_RISE },
            up: {
              x: 0,
              y: 0,
              transition: {
                duration: FAN_RISE_S,
                delay: index * FAN_STAGGER_S,
                ease: REVEAL_EASE,
              },
            },
            spread: {
              ...spread,
              transition: { duration: FAN_SPREAD_S, ease: REVEAL_EASE },
            },
          }}
          className={cn(
            "absolute h-auto w-3/5 bg-white shadow-2xl ring-1 ring-black/10 dark:brightness-92",
            className,
          )}
        />
      ))}
    </motion.div>
  );
}

export function ClosingPanel() {
  return (
    <section className="overflow-hidden bg-glow-band">
      <Reveal className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-6 pt-20 lg:grid-cols-2 lg:gap-16 lg:pt-24 2xl:max-w-7xl">
        <div className="lg:pb-28">
          <h2 className="text-4xl leading-none font-semibold tracking-tighter text-balance sm:text-5xl sm:leading-none lg:text-6xl lg:leading-none">
            {m.landing_closing_title()}
          </h2>
          <p className="mt-6 max-w-md text-lg text-pretty text-foreground/75">
            {m.landing_closing_text()}
          </p>
          <div className="mt-10 grid gap-3 sm:flex">
            <StartButton />
            <DemoButton />
          </div>
        </div>
        <CvFan />
      </Reveal>
    </section>
  );
}
