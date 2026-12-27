import { cn } from "cn";
import { MoonIcon, SunIcon } from "lucide-react";

import { SchemeMenuOptions } from "#/features/color-scheme/scheme-menu-options";
import { GithubMark } from "#/pages/landing/components/github-mark";
import { GITHUB_URL } from "#/pages/landing/constants";
import { useScrolled } from "#/pages/landing/use-landing-motion";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button, buttonVariants } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";
import { EDITOR_PATH } from "#/shared/constants";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";

export function LandingHeader() {
  const scrolled = useScrolled();
  return (
    <div
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 border-b border-transparent transition-colors duration-200 data-scrolled:border-border data-scrolled:bg-background/80 data-scrolled:backdrop-blur-md"
    >
      <header className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-3 sm:px-6 2xl:max-w-7xl">
        <a href="/" aria-label={m.landing_home()} className="flex rounded-lg">
          <span className="flex items-center gap-2 text-lg leading-none font-semibold tracking-tight">
            <img src={LOGOMARK_URL} alt="" className="size-8 shrink-0" />
            <span className="hidden sm:inline">{APP_NAME}</span>
          </span>
        </a>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href={EDITOR_PATH}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {m.landing_open_editor()}
          </a>
          <IconTooltip label={m.landing_github()}>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
              )}
            >
              <GithubMark />
            </a>
          </IconTooltip>
          <DropdownMenu>
            <IconTooltip label={m.color_scheme_legend()}>
              <DropdownMenuTrigger
                render={<Button variant="outline" size="icon" />}
              >
                <SunIcon className="dark:hidden" />
                <MoonIcon className="hidden dark:block" />
              </DropdownMenuTrigger>
            </IconTooltip>
            <DropdownMenuContent align="end" className="w-48">
              <SchemeMenuOptions />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </div>
  );
}
