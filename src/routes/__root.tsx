import { TanStackDevtools } from "@tanstack/react-devtools";
import { FormDevtoolsPanel as TanStackFormDevtoolsPanel } from "@tanstack/react-form-devtools";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { useApplyColorScheme } from "#/features/color-scheme/use-color-scheme";
import { ensureTemporal } from "#/shared/lib/temporal";

export const Route = createRootRoute({
  beforeLoad: ensureTemporal,
  component: RootLayout,
});

function RootLayout() {
  useApplyColorScheme();
  return (
    <>
      <Outlet />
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
    </>
  );
}
