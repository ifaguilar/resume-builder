import { cn } from "cn";
import { MousePointer2Icon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { AccentSwatches } from "#/features/design/components/accent-swatches";
import {
  TEMPLATE_IMAGE_HEIGHT,
  TEMPLATE_IMAGE_WIDTH,
  TEMPLATE_OPTIONS,
} from "#/features/design/constants";
import { cvLanguageSample } from "#/features/design/cv-language-sample";
import {
  Eyebrow,
  SectionTitle,
} from "#/features/landing/components/section-parts";
import {
  ACCENT_STEP_MS,
  CROSSFADE_DURATION_S,
  CHOICE_CYCLE_MS,
  STAGE_IMAGE_SIZES,
} from "#/features/landing/constants";
import { cvImage } from "#/features/landing/cv-images";
import { useTicker } from "#/features/landing/use-landing-motion";
import { CV_LANGUAGES } from "#/features/languages/constants";
import type { CvLanguage } from "#/features/languages/constants";
import { languageName } from "#/features/languages/language-name";
import {
  ACCENT_COLORS,
  DEFAULT_ACCENT_COLOR,
  DEFAULT_TEMPLATE_ID,
} from "#/features/resume/constants";
import type { TemplateId } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

const CV_IMAGES = {
  en: cvImage("cv-en"),
  classic: cvImage("cv-en-classic"),
  es: cvImage("cv-es"),
  fr: cvImage("cv-fr"),
  de: cvImage("cv-de"),
  teal: cvImage("cv-es-teal"),
  a4: cvImage("cv-es-teal-a4"),
} as const;
type CvImage = keyof typeof CV_IMAGES;
const CV_IMAGE_NAMES = Object.keys(CV_IMAGES).filter(
  (name): name is CvImage => name in CV_IMAGES,
);

const STEP_IDS = ["template", "language", "accent", "page"] as const;
type StepId = (typeof STEP_IDS)[number];

const SETTLED_LANGUAGE: CvLanguage = "es";
const LETTER_IMAGE_WIDTH = 1224;
const LETTER_IMAGE_HEIGHT = 1584;
const A4_IMAGE_WIDTH = 1224;
const A4_IMAGE_HEIGHT = 1731;
const LETTER_RATIO = LETTER_IMAGE_WIDTH / LETTER_IMAGE_HEIGHT;
const A4_RATIO = A4_IMAGE_WIDTH / A4_IMAGE_HEIGHT;
const A4_WIDTH = "97%";
const FULL_WIDTH = "100%";
const CURSOR_SCALE = 0.6;
const ACCENT_STEPS = 2;
const PAGE_STEPS = 2;
const ACTIVE_LINE = 0.5;

function CvStack({
  shown,
  reduced,
  shrinkA4 = false,
  className,
}: {
  shown: CvImage;
  reduced: boolean;
  shrinkA4?: boolean;
  className?: string;
}) {
  const a4 = shown === "a4";
  const transition = { duration: reduced ? 0 : CROSSFADE_DURATION_S };
  return (
    <motion.div
      initial={false}
      animate={{
        width: a4 && shrinkA4 ? A4_WIDTH : FULL_WIDTH,
        aspectRatio: a4 ? A4_RATIO : LETTER_RATIO,
      }}
      transition={transition}
      className={cn(
        "relative mx-auto overflow-hidden bg-white ring-1 ring-neutral-950/10 dark:ring-white/10",
        className,
      )}
    >
      {CV_IMAGE_NAMES.map((name) => (
        <motion.img
          key={name}
          {...CV_IMAGES[name]}
          sizes={STAGE_IMAGE_SIZES}
          alt=""
          loading="lazy"
          decoding="async"
          initial={false}
          animate={{ opacity: name === shown ? 1 : 0 }}
          transition={transition}
          className="absolute inset-0 size-full object-cover object-top"
        />
      ))}
    </motion.div>
  );
}

function InlineCv({
  shown,
  reduced,
  cropped,
}: {
  shown: CvImage;
  reduced: boolean;
  cropped: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-8 lg:hidden",
        cropped && "max-h-96 overflow-hidden mask-b-from-60%",
      )}
    >
      <CvStack
        shown={shown}
        reduced={reduced}
        className="rounded-sm shadow-xl"
      />
    </div>
  );
}

function Step({
  id,
  active,
  number,
  title,
  text,
  stepRef,
  children,
}: {
  id: StepId;
  active: StepId | null;
  number: string;
  title: string;
  text: string;
  stepRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={stepRef}
      data-active={active === id || undefined}
      className="group flex flex-col justify-center lg:h-svh"
    >
      <p className="text-sm font-medium text-muted-foreground tabular-nums">
        {number}
      </p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight transition-colors duration-300 motion-reduce:transition-none lg:text-muted-foreground lg:group-data-active:text-foreground">
        {title}
      </h3>
      <p className="mt-3 max-w-md text-lg text-pretty text-muted-foreground">
        {text}
      </p>
      <div className="transition-opacity duration-300 motion-reduce:transition-none lg:opacity-30 lg:group-data-active:opacity-100">
        {children}
      </div>
    </div>
  );
}

function Cursor({ className }: { className: string }) {
  return (
    <motion.span
      initial={{ scale: CURSOR_SCALE, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring" }}
      className={cn("absolute text-foreground drop-shadow-md", className)}
    >
      <MousePointer2Icon className="size-5 fill-background" />
    </motion.span>
  );
}

function TemplateCards({
  template,
  cursor,
}: {
  template: TemplateId;
  cursor: boolean;
}) {
  const id = useId();
  return (
    <div inert aria-hidden className="mt-6 max-w-sm">
      <RadioGroup value={template} className="grid-cols-2">
        {TEMPLATE_OPTIONS.map((option) => (
          <FieldLabel
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className="relative bg-card"
          >
            <Field>
              <img
                src={option.image}
                alt=""
                width={TEMPLATE_IMAGE_WIDTH}
                height={TEMPLATE_IMAGE_HEIGHT}
                loading="lazy"
                decoding="async"
                className="rounded-sm bg-white ring-1 ring-neutral-950/10 dark:ring-white/10"
              />
              <div className="flex items-center justify-between gap-2">
                <FieldTitle>{option.title()}</FieldTitle>
                <RadioGroupItem
                  value={option.value}
                  id={`${id}-${option.value}`}
                />
              </div>
            </Field>
            {cursor && option.value === template ? (
              <Cursor className="right-1 bottom-1" />
            ) : null}
          </FieldLabel>
        ))}
      </RadioGroup>
    </div>
  );
}

function LanguageCards({
  language,
  cursor,
}: {
  language: CvLanguage;
  cursor: boolean;
}) {
  const id = useId();
  return (
    <div inert aria-hidden className="mt-6 max-w-md">
      <RadioGroup value={language} className="grid-cols-1 sm:grid-cols-2">
        {CV_LANGUAGES.map((option) => (
          <FieldLabel
            key={option}
            htmlFor={`${id}-${option}`}
            className="relative bg-card"
          >
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle lang={option}>{languageName(option)}</FieldTitle>
                <FieldDescription lang={option} className="tabular-nums">
                  {cvLanguageSample(option)}
                </FieldDescription>
              </FieldContent>
              <RadioGroupItem value={option} id={`${id}-${option}`} />
            </Field>
            {cursor && option === language ? (
              <Cursor className="top-5 right-2" />
            ) : null}
          </FieldLabel>
        ))}
      </RadioGroup>
    </div>
  );
}

function AccentRow({ teal }: { teal: boolean }) {
  return (
    <div inert aria-hidden className="mt-6 max-w-md">
      <AccentSwatches
        value={teal ? ACCENT_COLORS.teal : DEFAULT_ACCENT_COLOR}
      />
    </div>
  );
}

function PageSizeCards({ a4 }: { a4: boolean }) {
  const id = useId();
  const options = [
    {
      value: "LETTER",
      title: m.design_letter_title(),
      dimensions: m.design_letter_dimensions(),
    },
    {
      value: "A4",
      title: m.design_a4_title(),
      dimensions: m.design_a4_dimensions(),
    },
  ];
  return (
    <div inert aria-hidden className="mt-6 max-w-md">
      <RadioGroup
        value={a4 ? "A4" : "LETTER"}
        className="grid-cols-1 sm:grid-cols-2"
      >
        {options.map((option) => (
          <FieldLabel
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className="bg-card"
          >
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{option.title}</FieldTitle>
                <FieldDescription className="tabular-nums">
                  {option.dimensions}
                </FieldDescription>
              </FieldContent>
              <RadioGroupItem
                value={option.value}
                id={`${id}-${option.value}`}
              />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </div>
  );
}

function useActiveStep(
  steps: Record<StepId, RefObject<HTMLDivElement | null>>,
): StepId | null {
  const [active, setActive] = useState<StepId | null>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const line = window.innerHeight * ACTIVE_LINE;
        const passed = STEP_IDS.filter((id) => {
          const top = steps[id].current?.getBoundingClientRect().top;
          return top !== undefined && top < line;
        });
        setActive(passed.at(-1) ?? null);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [steps]);
  return active;
}

export function MakeItYours() {
  const reduced = useReducedMotion() ?? false;
  const templateRef = useRef<HTMLDivElement>(null);
  const languageRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [steps] = useState(() => ({
    template: templateRef,
    language: languageRef,
    accent: accentRef,
    page: pageRef,
  }));
  const active = useActiveStep(steps);
  const cycling = !reduced;

  const templateTick = useTicker(
    cycling && active === "template",
    CHOICE_CYCLE_MS,
    TEMPLATE_OPTIONS.length,
    true,
  );
  const template =
    cycling && active === "template"
      ? (TEMPLATE_OPTIONS[templateTick]?.value ?? DEFAULT_TEMPLATE_ID)
      : DEFAULT_TEMPLATE_ID;

  const languageTick = useTicker(
    cycling && active === "language",
    CHOICE_CYCLE_MS,
    CV_LANGUAGES.length,
    true,
  );
  const language =
    cycling && active === "language"
      ? (CV_LANGUAGES[languageTick] ?? SETTLED_LANGUAGE)
      : SETTLED_LANGUAGE;

  const accentTick = useTicker(
    cycling && (active === "accent" || active === "page"),
    ACCENT_STEP_MS,
    ACCENT_STEPS,
    false,
  );
  const teal = reduced || accentTick === ACCENT_STEPS - 1;

  const pageTick = useTicker(
    cycling && active === "page",
    ACCENT_STEP_MS,
    PAGE_STEPS,
    false,
  );
  const a4 = reduced || pageTick === PAGE_STEPS - 1;

  const templateImage: CvImage = template === "classic" ? "classic" : "en";
  const accentImage: CvImage = teal ? "teal" : SETTLED_LANGUAGE;
  const pageImage: CvImage = a4 ? "a4" : "teal";
  const stageImage: CvImage =
    active === "language"
      ? language
      : active === "accent"
        ? accentImage
        : active === "page"
          ? pageImage
          : templateImage;

  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 lg:pb-32 2xl:max-w-7xl">
      <Eyebrow>{m.landing_make_eyebrow()}</Eyebrow>
      <SectionTitle className="max-w-2xl">
        {m.landing_make_title()}
      </SectionTitle>
      <div className="mt-14 grid grid-cols-1 gap-20 lg:mt-0 lg:grid-cols-2 lg:gap-16">
        <div className="grid gap-20 lg:gap-0">
          <Step
            id="template"
            active={active}
            number="01"
            title={m.landing_make_template_title()}
            text={m.landing_make_template_text()}
            stepRef={templateRef}
          >
            <TemplateCards
              template={template}
              cursor={cycling && active === "template"}
            />
            <InlineCv shown={templateImage} reduced={reduced} cropped />
          </Step>
          <Step
            id="language"
            active={active}
            number="02"
            title={m.landing_make_language_title()}
            text={m.landing_make_language_text()}
            stepRef={languageRef}
          >
            <LanguageCards
              language={language}
              cursor={cycling && active === "language"}
            />
            <InlineCv shown={language} reduced={reduced} cropped />
          </Step>
          <Step
            id="accent"
            active={active}
            number="03"
            title={m.landing_make_accent_title()}
            text={m.landing_make_accent_text()}
            stepRef={accentRef}
          >
            <AccentRow teal={teal} />
            <InlineCv shown={accentImage} reduced={reduced} cropped />
          </Step>
          <Step
            id="page"
            active={active}
            number="04"
            title={m.landing_make_page_title()}
            text={m.landing_make_page_text()}
            stepRef={pageRef}
          >
            <PageSizeCards a4={a4} />
            <InlineCv shown={pageImage} reduced={reduced} cropped={false} />
          </Step>
        </div>
        <div inert aria-hidden className="hidden lg:block">
          <div className="sticky top-0 flex h-svh items-center pt-14">
            <div className="mx-auto w-full max-w-sm xl:max-w-md">
              <CvStack
                shown={stageImage}
                reduced={reduced}
                shrinkA4
                className="rounded-lg shadow-2xl shadow-neutral-950/30 dark:shadow-black/60"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
