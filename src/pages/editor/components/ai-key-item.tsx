import { SparklesIcon, Trash2Icon } from "lucide-react";
import { use } from "react";

import { removeAiKey, useAiProvider } from "#/features/ai/ai-key";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "#/shared/components/ui/dropdown-menu";

export function AiKeyItem({ onSetUp }: { onSetUp: (() => void) | undefined }) {
  const provider = useAiProvider();
  const announce = use(AnnounceContext);

  if (!provider && !onSetUp) {
    return null;
  }

  return (
    <>
      <DropdownMenuSeparator />
      {provider ? (
        <DropdownMenuItem
          onClick={() => {
            removeAiKey();
            announce(m.ai_key_removed());
          }}
        >
          <Trash2Icon />
          {m.ai_key_remove_named(provider)}
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem onClick={onSetUp}>
          <SparklesIcon />
          {m.ai_setup_title()}
        </DropdownMenuItem>
      )}
    </>
  );
}
