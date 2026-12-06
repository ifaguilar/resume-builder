import { Extension } from "@tiptap/core";
import type { Editor, Extensions, JSONContent } from "@tiptap/core";
import { Bold } from "@tiptap/extension-bold";
import { Italic } from "@tiptap/extension-italic";
import { Text } from "@tiptap/extension-text";
import { UndoRedo } from "@tiptap/extensions";
import type { Slice } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
import { useEditor } from "@tiptap/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { LinkMark } from "#/features/resume-form/fields/rich-text/link-mark";
import { toggleEmphasis } from "#/features/resume-form/fields/rich-text/rich-text-commands";
import {
  BOLD_MARK,
  BULLET_LIST_NODE,
  ITALIC_MARK,
  ORDERED_LIST_NODE,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";

const KEYMAP_PRIORITY = 1000;

export type KeyHandlers = Record<string, (editor: Editor) => boolean>;

export type RichEditorOptions = {
  extensions: Extensions;
  content: JSONContent;
  keys: KeyHandlers;
  attributes: Record<string, string>;
  handlePaste?: (view: EditorView, slice: Slice) => boolean;
  onUpdate: (editor: Editor) => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

export function useRichEditor(options: RichEditorOptions) {
  const { keys } = options;
  const latest = useRef(options);
  const linkOpenRef = useRef(false);
  const [linkOpen, setLinkOpen] = useState(false);

  useLayoutEffect(() => {
    latest.current = options;
  });

  function openLink() {
    linkOpenRef.current = true;
    setLinkOpen(true);
  }

  const editor = useEditor({
    injectCSS: false,
    enableInputRules: [BULLET_LIST_NODE, ORDERED_LIST_NODE],
    enablePasteRules: false,
    content: options.content,
    extensions: [
      ...options.extensions,
      Text,
      Bold,
      Italic,
      UndoRedo,
      LinkMark,
      Extension.create({
        name: "richTextKeys",
        priority: KEYMAP_PRIORITY,
        addKeyboardShortcuts() {
          const shortcuts: Record<string, () => boolean> = {
            "Mod-b": () => toggleEmphasis(this.editor, BOLD_MARK),
            "Mod-i": () => toggleEmphasis(this.editor, ITALIC_MARK),
            "Mod-k": () => {
              openLink();
              return true;
            },
          };
          for (const [key, handler] of Object.entries(keys)) {
            shortcuts[key] = () => handler(this.editor);
          }
          return shortcuts;
        },
      }),
    ],
    editorProps: {
      attributes: options.attributes,
      handlePaste: (view, _event, slice) =>
        latest.current.handlePaste?.(view, slice) ?? false,
    },
  });

  useEffect(() => {
    const update = () => latest.current.onUpdate(editor);
    const focus = () => latest.current.onFocus?.();
    const blur = () => {
      if (!linkOpenRef.current) {
        latest.current.onBlur?.();
      }
    };
    editor.on("update", update);
    editor.on("focus", focus);
    editor.on("blur", blur);
    return () => {
      editor.off("update", update);
      editor.off("focus", focus);
      editor.off("blur", blur);
    };
  }, [editor]);

  function changeLinkOpen(open: boolean) {
    if (open) {
      openLink();
      return;
    }
    linkOpenRef.current = false;
    setLinkOpen(false);
    requestAnimationFrame(() => {
      if (!editor.isDestroyed && !editor.isFocused) {
        latest.current.onBlur?.();
      }
    });
  }

  return { editor, linkOpen, changeLinkOpen };
}
