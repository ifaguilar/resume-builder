import { useEditorState } from "@tiptap/react";
import { useEffect, useRef } from "react";

import {
  activeItem,
  joinWithNext,
  joinWithPrevious,
  pasteItems,
  splitItem,
} from "#/features/resume-form/fields/rich-text/bullet-list-commands";
import {
  docItems,
  listDoc,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import { RichTextFrame } from "#/features/resume-form/fields/rich-text/rich-text-frame";
import { BULLET_LIST_NODES } from "#/features/resume-form/fields/rich-text/rich-text-nodes";
import type { KeyHandlers } from "#/features/resume-form/fields/rich-text/use-rich-editor";
import { useRichEditor } from "#/features/resume-form/fields/rich-text/use-rich-editor";

type BulletListEditorProps = {
  items: readonly string[];
  label: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (items: string[]) => void;
  onActiveItemChange: (index: number | null) => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

const LIST_KEYS: KeyHandlers = {
  Enter: splitItem,
  "Shift-Enter": splitItem,
  Backspace: joinWithPrevious,
  Delete: joinWithNext,
};

function itemsKey(items: readonly string[]): string {
  return JSON.stringify(items);
}

export function BulletListEditor({
  items,
  label,
  placeholder,
  invalid,
  describedBy,
  onChange,
  onActiveItemChange,
  onFocus,
  onBlur,
}: BulletListEditorProps) {
  const emitted = useRef(itemsKey(items));
  const { editor, linkOpen, changeLinkOpen } = useRichEditor({
    extensions: BULLET_LIST_NODES,
    content: listDoc(items),
    keys: LIST_KEYS,
    attributes: {
      "aria-multiline": "true",
      "aria-label": label,
      ...(invalid ? { "aria-invalid": "true" } : {}),
      ...(describedBy ? { "aria-describedby": describedBy } : {}),
    },
    handlePaste: pasteItems,
    onUpdate: (current) => {
      const next = docItems(current.state.doc);
      emitted.current = itemsKey(next);
      onChange(next);
    },
    onFocus,
    onBlur,
  });

  useEffect(() => {
    const key = itemsKey(items);
    if (key === emitted.current) {
      return;
    }
    emitted.current = key;
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(listDoc(items), { emitUpdate: false })
      .run();
  }, [editor, items]);

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      isEmpty:
        current.state.doc.textContent === "" &&
        current.state.doc.firstChild?.childCount === 1,
      active: current.isFocused ? activeItem(current) : null,
    }),
  });

  useEffect(() => {
    onActiveItemChange(state.active);
  }, [state.active, onActiveItemChange]);

  return (
    <RichTextFrame
      editor={editor}
      variant="list"
      isEmpty={state.isEmpty}
      placeholder={placeholder}
      invalid={invalid}
      linkOpen={linkOpen}
      onLinkOpenChange={changeLinkOpen}
    />
  );
}
