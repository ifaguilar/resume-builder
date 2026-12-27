import { cn } from "cn";
import {
  ArrowLeftRightIcon,
  CheckIcon,
  FileBracesIcon,
  LockIcon,
} from "lucide-react";
import * as motion from "motion/react-m";
import type { ComponentProps } from "react";

import { JSON_EXTENSION } from "#/features/export/constants";
import { CV_IMAGE_HEIGHT, CV_IMAGE_WIDTH } from "#/features/sample/constants";
import { cvImage } from "#/features/sample/cv-images";
import {
  CardText,
  FeatureCard,
  Illustration,
  Reveal,
  SectionTitle,
  TextLink,
} from "#/pages/landing/components/section-parts";
import {
  BLOCK_REPLAY_STAGGER_S,
  BLOCK_STAGGER_S,
  DRAW_DELAY_S,
  DRAW_S,
  JSON_RESUME_NAME,
  JSON_RESUME_URL,
  REVEAL_EASE,
} from "#/pages/landing/constants";
import { sampleFileName } from "#/pages/landing/sample-file-name";
import { m } from "#/paraglide/messages.js";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";

const DRAW = { duration: DRAW_S, ease: REVEAL_EASE };

const RISE = {
  hidden: { y: "60%" },
  shown: { y: 0, transition: DRAW },
  hover: { y: -6, transition: DRAW },
};

const POP = {
  hidden: { scale: 0.5, opacity: 0 },
  shown: {
    scale: 1,
    opacity: 1,
    transition: { ...DRAW, delay: DRAW_DELAY_S },
  },
};

const SLIDE_LEFT = {
  hidden: { x: "40%", opacity: 0 },
  shown: { x: 0, opacity: 1, transition: DRAW },
  hover: { x: -5, transition: DRAW },
};

const SLIDE_RIGHT = {
  hidden: { x: "-40%", opacity: 0 },
  shown: { x: 0, opacity: 1, transition: DRAW },
  hover: { x: 5, transition: DRAW },
};

const READING_ORDER = [
  { top: "3.8%", height: "11.2%" },
  { top: "15.5%", height: "8.1%" },
  { top: "24.2%", height: "11.3%" },
  { top: "36.1%", height: "34.8%" },
].map((position, index) => ({
  position,
  number: index + 1,
  variants: {
    hidden: { opacity: 0, y: -6 },
    shown: {
      opacity: 1,
      y: 0,
      transition: { ...DRAW, delay: index * BLOCK_STAGGER_S },
    },
    hover: {
      opacity: [0, 1],
      transition: { ...DRAW, delay: index * BLOCK_REPLAY_STAGGER_S },
    },
  },
}));

function SampleCv({ className, ...props }: ComponentProps<typeof motion.img>) {
  return (
    <motion.img
      {...cvImage("cv-en")}
      alt=""
      width={CV_IMAGE_WIDTH}
      height={CV_IMAGE_HEIGHT}
      loading="lazy"
      decoding="async"
      className={cn("h-auto bg-white dark:brightness-92", className)}
      {...props}
    />
  );
}

function BrowserWindow() {
  return (
    <Illustration className="h-52 overflow-hidden px-4 pt-5 sm:px-6">
      <div className="h-full overflow-hidden rounded-t-xl border border-b-0 bg-muted shadow-lg">
        <div className="flex h-8 items-end px-2">
          <span className="flex h-7 items-center gap-1.5 rounded-t-lg bg-background px-3 text-xs font-medium whitespace-nowrap">
            <img src={LOGOMARK_URL} alt="" className="size-3.5" />
            {APP_NAME}
          </span>
        </div>
        <div className="flex h-9 items-center justify-between gap-3 border-b bg-background px-3 text-xs whitespace-nowrap">
          <span className="flex items-center gap-1.5 font-medium">
            <LockIcon className="size-3.5 text-muted-foreground" />
            {m.landing_why_browser()}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <motion.span variants={POP}>
              <CheckIcon className="size-3.5" />
            </motion.span>
            {m.landing_why_saved()}
          </span>
        </div>
        <div className="flex h-full justify-center bg-background pt-3">
          <SampleCv
            sizes="240px"
            variants={RISE}
            className="w-3/4 max-w-60 self-start shadow-lg"
          />
        </div>
      </div>
    </Illustration>
  );
}

function ReadingOrder() {
  return (
    <Illustration className="h-52 overflow-hidden px-4 pt-5 sm:px-6">
      <div className="relative mx-auto w-full max-w-68">
        <SampleCv sizes="272px" className="w-full shadow-lg" />
        {READING_ORDER.map(({ position, number, variants }) => (
          <motion.span
            key={number}
            variants={variants}
            style={position}
            className="absolute inset-x-3 rounded-sm border border-purple-500/60 bg-purple-500/10"
          >
            <span className="absolute -top-px -left-6 flex size-5 items-center justify-center rounded-full bg-main text-xs font-semibold text-white tabular-nums">
              {number}
            </span>
          </motion.span>
        ))}
      </div>
    </Illustration>
  );
}

function FileAndCv() {
  return (
    <Illustration className="flex h-52 flex-col items-center justify-center gap-3 px-4 sm:px-6">
      <div className="flex gap-4">
        <motion.div
          variants={SLIDE_LEFT}
          className="flex w-26 flex-col items-center justify-center gap-2 rounded-lg border bg-card shadow-sm"
        >
          <FileBracesIcon strokeWidth={1.5} className="size-9 text-primary" />
          <span className="font-mono text-xs text-muted-foreground">
            {JSON_EXTENSION}
          </span>
        </motion.div>
        <motion.span variants={POP} className="self-center">
          <ArrowLeftRightIcon className="size-5 text-muted-foreground" />
        </motion.span>
        <SampleCv
          sizes="104px"
          variants={SLIDE_RIGHT}
          className="w-26 rounded-lg border shadow-sm"
        />
      </div>
      <span className="text-xs font-medium">
        {sampleFileName(JSON_EXTENSION)}
      </span>
    </Illustration>
  );
}

export function WhyCards() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:py-32 2xl:max-w-7xl">
      <Reveal>
        <SectionTitle className="max-w-2xl">
          {m.landing_why_title()}
        </SectionTitle>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          <FeatureCard>
            <BrowserWindow />
            <CardText title={m.landing_why_private_title()}>
              {m.landing_why_private_text()}
            </CardText>
          </FeatureCard>
          <FeatureCard>
            <ReadingOrder />
            <CardText title={m.landing_why_ats_title()}>
              {m.landing_why_ats_text()}
            </CardText>
          </FeatureCard>
          <FeatureCard>
            <FileAndCv />
            <CardText title={m.landing_why_file_title()}>
              <TextLink
                text={m.landing_why_file_text()}
                phrase={JSON_RESUME_NAME}
                href={JSON_RESUME_URL}
              />
            </CardText>
          </FeatureCard>
        </div>
      </Reveal>
    </section>
  );
}
