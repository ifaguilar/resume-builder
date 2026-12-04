import { TanStackDevtools } from "@tanstack/react-devtools";
import { FormDevtoolsPanel as TanStackFormDevtoolsPanel } from "@tanstack/react-form-devtools";
import {
  HeadContent,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactNode } from "react";

import { colorSchemeScript } from "#/features/color-scheme/color-scheme-script";
import { useApplyColorScheme } from "#/features/color-scheme/use-color-scheme";
import { FONT_REGULAR_URL } from "#/features/templates/fonts/constants";
import { APP_NAME } from "#/shared/constants";
import { ensureTemporal } from "#/shared/lib/temporal";

import styles from "#/styles.css?url";

export const Route = createRootRoute({
  beforeLoad: ensureTemporal,
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: APP_NAME,
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: styles,
      },
      {
        rel: "icon",
        href: "/favicon.ico",
        sizes: "48x48 32x32 16x16",
      },
      {
        rel: "icon",
        href: "/favicon.svg",
        type: "image/svg+xml",
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png",
      },
      ...(import.meta.env.PROD
        ? [
            {
              rel: "preload",
              href: FONT_REGULAR_URL,
              as: "font",
              type: "font/ttf",
              crossOrigin: "anonymous" as const,
            },
          ]
        : []),
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  useApplyColorScheme();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ScriptOnce>{colorSchemeScript}</ScriptOnce>
        {children}
        <TanStackDevtools
          config={{
            position: "bottom-right",
            hideUntilHover: true,
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            {
              name: "Tanstack Form",
              render: <TanStackFormDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
