import { useEffect, useState } from "react";

import { Editor } from "#/features/editor/components/editor";
import type { Draft } from "#/features/storage/draft-format";
import { storage } from "#/features/storage/storage";

// Why the editor's draft was swapped out, so the new editor can confirm it.
export type Replacement = "import" | "new";

export function EditorPage({ draft }: { draft: Draft | undefined }) {
  const [current, setCurrent] = useState<{
    draft: Draft | undefined;
    count: number;
    replacement: Replacement | null;
  }>({ draft, count: 0, replacement: null });

  // An effect, not the click handler: the old editor's autosave flushes on
  // unmount, and React runs every unmount cleanup before mount effects, so
  // this save comes last and the new draft wins.
  useEffect(() => {
    if (current.replacement && current.draft) {
      void storage.saveDraft(current.draft);
    }
  }, [current]);

  // A new key gives the new draft a fresh form: list keys, field state and
  // warnings all start from it.
  return (
    <Editor
      key={current.count}
      draft={current.draft}
      replacement={current.replacement}
      onReplace={(next, replacement) =>
        setCurrent(({ count }) => ({
          draft: next,
          count: count + 1,
          replacement,
        }))
      }
    />
  );
}
