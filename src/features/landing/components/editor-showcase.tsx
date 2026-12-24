import {
  Eyebrow,
  Lead,
  Reveal,
  SectionTitle,
} from "#/features/landing/components/section-parts";
import { DemoButton } from "#/features/landing/components/start-actions";
import editorDark from "#/features/landing/images/editor-dark.webp";
import editorLight from "#/features/landing/images/editor-light.webp";
import editorPhoneDark from "#/features/landing/images/editor-phone-dark.webp";
import editorPhoneLight from "#/features/landing/images/editor-phone-light.webp";
import { m } from "#/paraglide/messages.js";

const DESKTOP_WIDTH = 2880;
const DESKTOP_HEIGHT = 1800;
const PHONE_WIDTH = 1170;
const PHONE_HEIGHT = 2532;

export function EditorShowcase() {
  const phoneAlt = m.landing_editor_phone_alt();
  const desktopAlt = m.landing_editor_alt();
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24 lg:pt-32 2xl:max-w-7xl">
      <Reveal>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{m.landing_editor_eyebrow()}</Eyebrow>
          <SectionTitle>{m.landing_editor_title()}</SectionTitle>
          <Lead className="mt-6">{m.landing_editor_intro()}</Lead>
        </div>
        <div className="mx-auto mt-14 max-w-xs overflow-hidden rounded-3xl bg-card shadow-2xl ring-1 shadow-neutral-950/20 ring-neutral-950/10 sm:hidden dark:shadow-black/60 dark:ring-white/10">
          <img
            src={editorPhoneLight}
            alt={phoneAlt}
            width={PHONE_WIDTH}
            height={PHONE_HEIGHT}
            loading="lazy"
            decoding="async"
            className="w-full dark:hidden"
          />
          <img
            src={editorPhoneDark}
            alt={phoneAlt}
            width={PHONE_WIDTH}
            height={PHONE_HEIGHT}
            loading="lazy"
            decoding="async"
            className="hidden w-full dark:block"
          />
        </div>
        <div className="mt-14 hidden overflow-hidden rounded-2xl bg-card shadow-2xl ring-1 shadow-neutral-950/20 ring-neutral-950/10 sm:block dark:shadow-black/60 dark:ring-white/10">
          <img
            src={editorLight}
            alt={desktopAlt}
            width={DESKTOP_WIDTH}
            height={DESKTOP_HEIGHT}
            loading="lazy"
            decoding="async"
            className="w-full dark:hidden"
          />
          <img
            src={editorDark}
            alt={desktopAlt}
            width={DESKTOP_WIDTH}
            height={DESKTOP_HEIGHT}
            loading="lazy"
            decoding="async"
            className="hidden w-full dark:block"
          />
        </div>
        <div className="mt-10 grid sm:flex sm:justify-center">
          <DemoButton />
        </div>
      </Reveal>
    </section>
  );
}
