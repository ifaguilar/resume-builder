import { DownloadIcon, FileBracesIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { useRef } from "react";

import { ZoomControls } from "#/features/pdf-preview/components/zoom-controls";
import { cvImage } from "#/features/sample/cv-images";
import {
  CardText,
  FeatureCard,
  Illustration,
  Reveal,
  SectionTitle,
} from "#/pages/landing/components/section-parts";
import {
  COUNT_DURATION_S,
  DIP_PX,
  DIP_S,
  PREVIEW_IMAGE_SIZES,
  PREVIEW_ZOOM,
  PREVIEW_ZOOM_START,
  REVEAL_EASE,
  SAMPLE_HEADLINE,
  TYPING_STEP_MS,
} from "#/pages/landing/constants";
import {
  useCountedNumber,
  usePlayOnce,
  useTypedText,
} from "#/pages/landing/use-landing-motion";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";
import { Button } from "#/shared/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldTitle,
} from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";

const PREVIEW_CV = cvImage("cv-en");

const DIP = {
  shown: { y: 0 },
  hover: {
    y: [0, DIP_PX, 0],
    transition: { duration: DIP_S, ease: REVEAL_EASE },
  },
};

function ignore(): void {
  return undefined;
}

function HeadlineField() {
  const ref = useRef<HTMLDivElement>(null);
  const { started, reduced } = usePlayOnce(ref);
  const typed = useTypedText(SAMPLE_HEADLINE, started, reduced, TYPING_STEP_MS);
  return (
    <Illustration className="flex h-56 flex-col justify-center px-4 sm:px-6">
      <div ref={ref}>
        <Field className="gap-1.5">
          <FieldTitle>{m.form_headline_label()}</FieldTitle>
          <Input readOnly value={typed} />
          <FieldDescription>{m.form_headline_tip()}</FieldDescription>
        </Field>
      </div>
    </Illustration>
  );
}

function PreviewThumbnail() {
  const ref = useRef<HTMLDivElement>(null);
  const { started, reduced } = usePlayOnce(ref);
  const zoom = useCountedNumber(
    PREVIEW_ZOOM_START,
    PREVIEW_ZOOM,
    started,
    reduced,
  );
  return (
    <Illustration className="relative h-56 overflow-hidden">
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
          className="absolute top-6 left-1/2 w-56 origin-top -translate-x-1/2 rounded-sm bg-white shadow-lg ring-1 ring-black/10 dark:brightness-92"
        />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <ZoomControls zoom={zoom} fit={PREVIEW_ZOOM} onZoomChange={ignore} />
        </div>
      </div>
    </Illustration>
  );
}

function DippingArrow() {
  return (
    <motion.span variants={DIP} className="flex">
      <DownloadIcon />
    </motion.span>
  );
}

function ExportCards() {
  return (
    <Illustration className="flex h-56 flex-col justify-center gap-3 px-4 sm:px-6">
      <ActionCard
        icon={FileBracesIcon}
        title={m.form_finish_copy_title()}
        description={m.form_finish_json_description()}
        actionIcon={<DippingArrow />}
        onClick={ignore}
      />
      <Button className="self-end">
        <DippingArrow />
        {m.export_pdf_button()}
      </Button>
    </Illustration>
  );
}

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:py-32 2xl:max-w-7xl">
      <Reveal>
        <div className="max-w-2xl">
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
