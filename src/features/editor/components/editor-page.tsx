import { use, useState } from "react";

import { Editor } from "#/features/editor/components/editor";
import { REPLACEMENT_MESSAGES } from "#/features/editor/constants";
import type { Replacement } from "#/features/editor/constants";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage } from "#/features/storage/storage";
import { AnnounceContext } from "#/shared/components/announce-context";
import { LiveAnnouncer } from "#/shared/components/live-announcer";

type EditorPageProps = {
  draft: Draft | undefined;
  storage: DraftStorage;
};

function ReplaceableEditor({ draft, storage }: EditorPageProps) {
  const announce = use(AnnounceContext);
  const [current, setCurrent] = useState({ draft, count: 0 });

  function replace(next: Draft, replacement: Replacement) {
    void storage.saveDraft(next);
    announce(REPLACEMENT_MESSAGES[replacement]());
    setCurrent(({ count }) => ({ draft: next, count: count + 1 }));
  }

  return (
    <Editor
      key={current.count}
      draft={current.draft}
      storage={storage}
      onReplace={replace}
    />
  );
}

export function EditorPage(props: EditorPageProps) {
  return (
    <LiveAnnouncer>
      <ReplaceableEditor {...props} />
    </LiveAnnouncer>
  );
}
