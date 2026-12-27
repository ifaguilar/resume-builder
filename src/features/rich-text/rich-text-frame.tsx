import type { Editor } from "@tiptap/core";
import { EditorContent } from "@tiptap/react";
import { cn } from "cn";

import { RichTextToolbar } from "#/features/rich-text/rich-text-toolbar";

type RichTextFrameProps = {
  editor: Editor;
  variant: "text" | "list";
  lists?: boolean;
  isEmpty: boolean;
  placeholder?: string;
  invalid?: boolean;
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
};

export function RichTextFrame({
  editor,
  variant,
  lists = false,
  isEmpty,
  placeholder,
  invalid,
  linkOpen,
  onLinkOpenChange,
}: RichTextFrameProps) {
  return (
    <div
      data-slot="rich-text"
      data-invalid={invalid || undefined}
      className="flex w-full min-w-0 flex-col rounded-lg border border-input bg-field text-base transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 not-focus-within:not-data-invalid:hover:border-muted-foreground data-invalid:border-warning data-invalid:ring-warning/20 md:text-sm dark:data-invalid:border-warning/50 dark:data-invalid:ring-warning/40"
    >
      <div className="border-b px-1.5 py-1">
        <RichTextToolbar
          editor={editor}
          lists={lists}
          linkOpen={linkOpen}
          onLinkOpenChange={onLinkOpenChange}
        />
      </div>
      <div className="relative flex min-h-24 grow cursor-text flex-col">
        <EditorContent editor={editor} className="flex grow flex-col" />
        {isEmpty && placeholder ? (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-2.5 right-3.5 text-muted-foreground",
              variant === "list" ? "left-8.5" : "left-3.5",
            )}
          >
            {placeholder}
          </span>
        ) : null}
      </div>
    </div>
  );
}
