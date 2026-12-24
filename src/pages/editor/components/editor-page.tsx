import { use, useState } from "react";
import type { ReactNode } from "react";

import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage } from "#/features/storage/draft-storage";
import { Editor } from "#/pages/editor/components/editor";
import { REPLACEMENT_MESSAGES } from "#/pages/editor/constants";
import type { Replacement } from "#/pages/editor/constants";
import type { EditorDemo } from "#/pages/editor/editor-demo";
import { AnnounceContext } from "#/shared/components/announce-context";
import { LiveAnnouncer } from "#/shared/components/live-announcer";

type EditorPageProps = {
  draft: Draft | undefined;
  storage: DraftStorage;
  demo?: EditorDemo;
  page?: ReactNode;
};

function ReplaceableEditor({ draft, storage, demo, page }: EditorPageProps) {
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
      demo={demo}
      page={page}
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
