import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { useEffect } from "react";
import type { ReactNode } from "react";

import { HOME_PATH } from "#/pages/app-errors/constants";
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
    <>
      <UiLanguage />
      <div className="flex min-h-dvh flex-col bg-desk text-foreground">
        <div className="@container/header shrink-0 border-b bg-background">
          <header className="flex h-14 items-center px-3 @lg/header:px-6">
            <a href={HOME_PATH}>
              <BrandLockup />
            </a>
          </header>
        </div>
        <main className="flex flex-1 justify-center bg-glow px-6 pt-16 pb-10 sm:items-center sm:pt-10 sm:pb-24">
          <div className="flex w-full max-w-xl flex-col items-center text-center">
            <Icon
              aria-hidden
              strokeWidth={1.5}
              className={cn(
                "size-14 sm:size-16",
                warning ? "text-warning" : "text-primary",
              )}
            />
            <h1 className="mt-6 font-heading text-4xl leading-none font-semibold tracking-tighter text-balance sm:text-5xl sm:leading-none">
              {title}
            </h1>
            <p className="mt-4 max-w-md text-lg text-pretty text-foreground/75">
              {text}
            </p>
            <div className="mt-10 grid w-full gap-3 sm:w-max">{children}</div>
          </div>
        </main>
      </div>
    </>
  );
}

function UiLanguage() {
  useEffect(() => {
    document.documentElement.lang = getLocale();
  }, []);
  return null;
}
