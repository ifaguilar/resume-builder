import {
  Eyebrow,
  Lead,
  Reveal,
  SectionTitle,
} from "#/pages/landing/components/section-parts";
import { DemoButton } from "#/pages/landing/components/start-actions";
import editorDark from "#/pages/landing/images/editor-dark.webp";
import editorLight from "#/pages/landing/images/editor-light.webp";
import editorPhoneDark from "#/pages/landing/images/editor-phone-dark.webp";
import editorPhoneLight from "#/pages/landing/images/editor-phone-light.webp";
import { m } from "#/paraglide/messages.js";

const DESKTOP_SIZE = { width: 2880, height: 1800 };
const PHONE_SIZE = { width: 1170, height: 2532 };

function SchemeImage({
  light,
  dark,
  alt,
  size,
}: {
  light: string;
  dark: string;
  alt: string;
  size: { width: number; height: number };
}) {
  return (
    <>
      <img
        src={light}
        alt={alt}
        {...size}
        loading="lazy"
        decoding="async"
        className="w-full dark:hidden"
      />
      <img
        src={dark}
        alt={alt}
        {...size}
        loading="lazy"
        decoding="async"
        className="hidden w-full dark:block"
      />
    </>
  );
}

export function EditorShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24 lg:pt-32 2xl:max-w-7xl">
      <Reveal>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{m.landing_editor_eyebrow()}</Eyebrow>
          <SectionTitle>{m.landing_editor_title()}</SectionTitle>
          <Lead className="mt-6">{m.landing_editor_intro()}</Lead>
        </div>
        <div className="mx-auto mt-14 max-w-xs overflow-hidden rounded-3xl bg-card shadow-2xl ring-1 shadow-neutral-950/20 ring-neutral-950/10 sm:hidden dark:shadow-black/60 dark:ring-white/10">
          <SchemeImage
            light={editorPhoneLight}
            dark={editorPhoneDark}
            alt={m.landing_editor_phone_alt()}
            size={PHONE_SIZE}
          />
        </div>
        <div className="mt-14 hidden overflow-hidden rounded-2xl bg-card shadow-2xl ring-1 shadow-neutral-950/20 ring-neutral-950/10 sm:block dark:shadow-black/60 dark:ring-white/10">
          <SchemeImage
            light={editorLight}
            dark={editorDark}
            alt={m.landing_editor_alt()}
            size={DESKTOP_SIZE}
          />
        </div>
        <div className="mt-10 grid sm:flex sm:justify-center">
          <DemoButton />
        </div>
      </Reveal>
    </section>
  );
}
