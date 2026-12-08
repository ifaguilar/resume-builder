import { CSPProvider } from "@base-ui/react/csp-provider";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { FormDevtoolsPanel as TanStackFormDevtoolsPanel } from "@tanstack/react-form-devtools";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { useApplyColorScheme } from "#/features/color-scheme/use-color-scheme";
import { ensureTemporal } from "#/shared/lib/temporal";
import { disableZodEval } from "#/shared/lib/zod-jitless";

export const Route = createRootRoute({
  beforeLoad: async () => {
    disableZodEval();
    await ensureTemporal();
  },
  component: RootLayout,
});

function RootLayout() {
  useApplyColorScheme();
  return (
    <CSPProvider disableStyleElements>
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
    </CSPProvider>
  );
}
