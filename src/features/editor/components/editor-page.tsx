import { useEffect, useState } from "react";

import { Editor } from "#/features/editor/components/editor";
import type { Draft } from "#/features/storage/draft-format";
import { storage } from "#/features/storage/storage";

export type Replacement = "import" | "new";

export function EditorPage({ draft }: { draft: Draft | undefined }) {
  const [current, setCurrent] = useState<{
    draft: Draft | undefined;
    count: number;
    replacement: Replacement | null;
  }>({ draft, count: 0, replacement: null });

  useEffect(() => {
    if (current.replacement && current.draft) {
      void storage.saveDraft(current.draft);
    }
  }, [current]);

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
