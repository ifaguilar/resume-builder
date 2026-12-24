import { cn } from "cn";

import { NewTabLink } from "#/features/ai/components/new-tab-link";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

export function ProviderNotice({
  provider: { limitUrl, notice },
}: {
  provider: AiProvider;
}) {
  return (
    <aside
      className={cn(
        "flex flex-col gap-2 rounded-2xl border p-4 text-sm",
        notice.warning && "border-warning/30 bg-warning/5",
      )}
    >
      <p className={cn("font-medium", notice.warning && "text-warning")}>
        {notice.title()}
      </p>
      {notice.paragraphs.map((paragraph) => {
        const text = paragraph();
        return <p key={text}>{text}</p>;
      })}
      <NewTabLink href={limitUrl}>{m.ai_spending_limit()}</NewTabLink>
    </aside>
  );
}
