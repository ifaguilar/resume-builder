import { useEditorState } from "@tiptap/react";
import { useEffect, useRef } from "react";

import { textEnter } from "#/features/resume-form/fields/rich-text/rich-text-commands";
import {
  docMarkdown,
  markdownDoc,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import { RichTextFrame } from "#/features/resume-form/fields/rich-text/rich-text-frame";
import { TEXT_NODES } from "#/features/resume-form/fields/rich-text/rich-text-nodes";
import type { KeyHandlers } from "#/features/resume-form/fields/rich-text/use-rich-editor";
import { useRichEditor } from "#/features/resume-form/fields/rich-text/use-rich-editor";

type RichTextEditorProps = {
  value: string;
  label: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (markdown: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

const TEXT_KEYS: KeyHandlers = {
  Enter: textEnter,
  "Shift-Enter": textEnter,
};

export function RichTextEditor({
  value,
  label,
  placeholder,
  invalid,
  describedBy,
  onChange,
  onFocus,
  onBlur,
}: RichTextEditorProps) {
  const emitted = useRef(value);
  const { editor, linkOpen, changeLinkOpen } = useRichEditor({
    extensions: TEXT_NODES,
    content: markdownDoc(value),
    keys: TEXT_KEYS,
    attributes: {
      "aria-multiline": "true",
      "aria-label": label,
      ...(invalid ? { "aria-invalid": "true" } : {}),
      ...(describedBy ? { "aria-describedby": describedBy } : {}),
    },
    onUpdate: (current) => {
      const markdown = docMarkdown(current.state.doc);
      emitted.current = markdown;
      onChange(markdown);
    },
    onFocus,
    onBlur,
  });

  useEffect(() => {
    if (value === emitted.current) {
      return;
    }
    emitted.current = value;
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(markdownDoc(value), { emitUpdate: false })
      .run();
  }, [editor, value]);

  const isEmpty = useEditorState({
    editor,
    selector: ({ editor: current }) => current.isEmpty,
  });

  return (
    <RichTextFrame
      editor={editor}
      variant="text"
      lists
      isEmpty={isEmpty}
      placeholder={placeholder}
      invalid={invalid}
      linkOpen={linkOpen}
      onLinkOpenChange={changeLinkOpen}
    />
  );
}
