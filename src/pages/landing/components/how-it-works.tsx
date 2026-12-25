import { cn } from "cn";
import {
  DownloadIcon,
  FileBracesIcon,
  FileTextIcon,
  MinusIcon,
  PaletteIcon,
  PlusIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { useRef } from "react";

import { JSON_EXTENSION, PDF_EXTENSION } from "#/features/export/constants";
import { GainChip } from "#/features/resume-form/components/gain-chip";
import { cvImage } from "#/features/sample/cv-images";
import {
  CardText,
  Eyebrow,
  FeatureCard,
  Illustration,
  Reveal,
  SectionTitle,
} from "#/pages/landing/components/section-parts";
import {
  COUNT_DURATION_S,
  HEADLINE_GAIN,
  PREVIEW_IMAGE_SIZES,
  PREVIEW_ZOOM,
  PREVIEW_ZOOM_START,
  SAMPLE_HEADLINE,
  TYPING_STEP_MS,
} from "#/pages/landing/constants";
import { sampleFileName } from "#/pages/landing/sample-file-name";
import {
  useCountedText,
  usePlayOnce,
  useTypedText,
} from "#/pages/landing/use-landing-motion";
import { m } from "#/paraglide/messages.js";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";
import { ICON_POP_SCALE } from "#/shared/constants";

const PREVIEW_CV = cvImage("cv-en");

function formatZoom(percent: number): string {
  return m.preview_zoom_percent({ percent: String(percent) });
}

function HeadlineField() {
  const ref = useRef<HTMLDivElement>(null);
  const { started, reduced } = usePlayOnce(ref);
  const typed = useTypedText(SAMPLE_HEADLINE, started, reduced, TYPING_STEP_MS);
  const done = typed === SAMPLE_HEADLINE;
  return (
    <Illustration className="flex h-48 flex-col justify-center px-4 sm:px-6">
      <div ref={ref}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{m.form_headline_label()}</span>
          <motion.span
            initial={reduced ? false : { scale: ICON_POP_SCALE, opacity: 0 }}
            animate={done ? { scale: 1, opacity: 1 } : undefined}
            transition={{ type: "spring" }}
          >
            <GainChip points={HEADLINE_GAIN} />
          </motion.span>
        </div>
        <div className="mt-2 flex h-9 items-center rounded-4xl border bg-card px-3 text-sm">
          {typed}
          <span className="ml-0.5 h-4 w-px animate-pulse bg-foreground motion-reduce:animate-none" />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {m.form_headline_tip()}
        </p>
      </div>
    </Illustration>
  );
}

function PreviewThumbnail() {
  const ref = useRef<HTMLDivElement>(null);
  const { started, reduced } = usePlayOnce(ref);
  const zoom = useCountedText(
    PREVIEW_ZOOM_START,
    PREVIEW_ZOOM,
    started,
    reduced,
    formatZoom,
  );
  return (
    <Illustration className="relative h-48 overflow-hidden">
      <div ref={ref} className="absolute inset-0">
        <motion.img
          {...PREVIEW_CV}
          sizes={PREVIEW_IMAGE_SIZES}
          alt=""
          loading="lazy"
          decoding="async"
          initial={
            reduced ? false : { scale: PREVIEW_ZOOM_START / PREVIEW_ZOOM }
          }
          animate={started ? { scale: 1 } : undefined}
          transition={{ duration: COUNT_DURATION_S, ease: "easeOut" }}
          className="absolute top-6 left-1/2 w-56 origin-top -translate-x-1/2 rounded-sm bg-white shadow-lg ring-1 ring-neutral-950/10 dark:ring-white/10"
        />
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-4xl bg-neutral-900 px-2 py-1 text-sm font-medium whitespace-nowrap text-white shadow-lg dark:bg-neutral-800">
          <MinusIcon className="mx-1 size-4" />
          <motion.span className="tabular-nums">{zoom}</motion.span>
          <PlusIcon className="mx-1 size-4" />
          <span className="h-4 w-px bg-white/20" />
          <span className="flex items-center gap-1.5 px-1.5">
            <PaletteIcon className="size-4" />
            {m.editor_customize_button()}
          </span>
        </div>
      </div>
    </Illustration>
  );
}

function ExportItem({
  icon: Icon,
  title,
  fileName,
  highlighted,
}: {
  icon: LucideIcon;
  title: string;
  fileName: string;
  highlighted: boolean;
}) {
  return (
    <Item
      variant="outline"
      size="sm"
      className={cn(highlighted ? "bg-muted" : "bg-card")}
    >
      <ItemMedia
        className={cn(
          "size-9 rounded-lg text-foreground",
          highlighted ? "bg-card" : "bg-muted",
        )}
      >
        <Icon className="size-4" />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription className="truncate text-xs">
          {fileName}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-full border",
            highlighted
              ? "border-primary bg-primary text-primary-foreground"
              : "text-muted-foreground",
          )}
        >
          <DownloadIcon className="size-4" />
        </span>
      </ItemActions>
    </Item>
  );
}

function ExportCards() {
  return (
    <Illustration className="flex h-48 flex-col justify-center gap-2 px-4 sm:px-6">
      <ExportItem
        icon={FileTextIcon}
        title={m.export_pdf_button()}
        fileName={sampleFileName(PDF_EXTENSION)}
        highlighted
      />
      <ExportItem
        icon={FileBracesIcon}
        title={m.export_json_button()}
        fileName={sampleFileName(JSON_EXTENSION)}
        highlighted={false}
      />
    </Illustration>
  );
}

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:py-32 2xl:max-w-7xl">
      <Reveal>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{m.landing_how_eyebrow()}</Eyebrow>
          <SectionTitle>{m.landing_how_title()}</SectionTitle>
        </div>
        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          <li>
            <FeatureCard className="h-full">
              <HeadlineField />
              <CardText number={1} title={m.landing_how_fill_title()}>
                {m.landing_how_fill_text()}
              </CardText>
            </FeatureCard>
          </li>
          <li>
            <FeatureCard className="h-full">
              <PreviewThumbnail />
              <CardText number={2} title={m.landing_how_preview_title()}>
                {m.landing_how_preview_text()}
              </CardText>
            </FeatureCard>
          </li>
          <li>
            <FeatureCard className="h-full">
              <ExportCards />
              <CardText number={3} title={m.landing_how_download_title()}>
                {m.landing_how_download_text()}
              </CardText>
            </FeatureCard>
          </li>
        </ol>
      </Reveal>
    </section>
  );
}
