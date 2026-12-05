import { ClientOnly } from "@tanstack/react-router";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { useEffect } from "react";
import type { ReactNode } from "react";

import { EDITOR_PATH } from "#/features/app-errors/constants";
import { getLocale } from "#/paraglide/runtime.js";
import { BrandLockup } from "#/shared/components/brand-lockup";

export function StatusPage({
  icon: Icon,
  warning = false,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  warning?: boolean;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <ClientOnly>
      <UiLanguage />
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <div className="@container/header shrink-0 border-b">
          <header className="flex h-14 items-center px-3 @lg/header:px-6">
            <a href={EDITOR_PATH}>
              <BrandLockup />
            </a>
          </header>
        </div>
        <main className="flex flex-1 justify-center px-6 pt-16 pb-10 sm:items-center sm:pt-10 sm:pb-24">
          <div className="flex w-full max-w-xl flex-col items-center text-center">
            <div
              aria-hidden
              className={cn(
                "flex size-20 items-center justify-center rounded-3xl bg-linear-to-b from-white/0 to-white/15 shadow-2xl ring-1 ring-white/15 ring-inset sm:size-24",
                warning
                  ? "bg-amber-500 shadow-amber-500/30"
                  : "bg-purple-700 shadow-purple-700/40",
              )}
            >
              <Icon className="size-10 text-white/90 drop-shadow-md sm:size-12" />
            </div>
            <h1 className="mt-8 font-heading text-4xl font-bold tracking-tight text-balance sm:mt-10 sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">
              {text}
            </p>
            <div className="mt-10 grid w-full gap-3 sm:w-max">{children}</div>
          </div>
        </main>
      </div>
    </ClientOnly>
  );
}

function UiLanguage() {
  useEffect(() => {
    document.documentElement.lang = getLocale();
  }, []);
  return null;
}
