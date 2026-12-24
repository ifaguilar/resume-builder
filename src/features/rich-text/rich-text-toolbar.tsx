import { Toolbar } from "@base-ui/react/toolbar";
import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
} from "lucide-react";
import type { ComponentProps, MouseEvent } from "react";

import { KEYBOARD_CLOSE } from "#/features/rich-text/constants";
import { LinkForm } from "#/features/rich-text/link-form";
import { LINK_MARK } from "#/features/rich-text/link-mark";
import {
  toggleEmphasis,
  toggleList,
} from "#/features/rich-text/rich-text-commands";
import {
  BOLD_MARK,
  BULLET_LIST_NODE,
  ITALIC_MARK,
  ORDERED_LIST_NODE,
} from "#/features/rich-text/rich-text-doc";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "#/shared/components/ui/popover";
import { Separator } from "#/shared/components/ui/separator";
import { shortcutLabel } from "#/shared/lib/shortcut-label";

type RichTextToolbarProps = {
  editor: Editor;
  lists: boolean;
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
};

function keepEditorFocus(event: MouseEvent) {
  event.preventDefault();
}

function ToolbarButton({
  active,
  ...props
}: ComponentProps<typeof Toolbar.Button> & { active: boolean }) {
  return (
    <Toolbar.Button
      render={<Button variant="ghost" size="icon-sm" />}
      aria-pressed={active}
      className="text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
      onMouseDown={keepEditorFocus}
      {...props}
    />
  );
}

function ToolbarSeparator() {
  return <Separator orientation="vertical" className="mx-1 my-1.5" />;
}

export function RichTextToolbar({
  editor,
  lists,
  linkOpen,
  onLinkOpenChange,
}: RichTextToolbarProps) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive(BOLD_MARK),
      italic: current.isActive(ITALIC_MARK),
      link: current.isActive(LINK_MARK),
      bullets: current.isActive(BULLET_LIST_NODE),
      numbers: current.isActive(ORDERED_LIST_NODE),
    }),
  });

  return (
    <Toolbar.Root
      aria-label={m.form_format_toolbar()}
      className="flex items-stretch gap-0.5"
    >
      <IconTooltip label={m.form_format_bold({ shortcut: shortcutLabel("B") })}>
        <ToolbarButton
          active={active.bold}
          onClick={() => toggleEmphasis(editor, BOLD_MARK)}
        >
          <BoldIcon />
        </ToolbarButton>
      </IconTooltip>
      <IconTooltip
        label={m.form_format_italic({ shortcut: shortcutLabel("I") })}
      >
        <ToolbarButton
          active={active.italic}
          onClick={() => toggleEmphasis(editor, ITALIC_MARK)}
        >
          <ItalicIcon />
        </ToolbarButton>
      </IconTooltip>
      <ToolbarSeparator />
      {lists ? (
        <>
          <IconTooltip label={m.form_format_bullet_list()}>
            <ToolbarButton
              active={active.bullets}
              onClick={() => toggleList(editor, BULLET_LIST_NODE)}
            >
              <ListIcon />
            </ToolbarButton>
          </IconTooltip>
          <IconTooltip label={m.form_format_numbered_list()}>
            <ToolbarButton
              active={active.numbers}
              onClick={() => toggleList(editor, ORDERED_LIST_NODE)}
            >
              <ListOrderedIcon />
            </ToolbarButton>
          </IconTooltip>
          <ToolbarSeparator />
        </>
      ) : null}
      <Popover open={linkOpen} onOpenChange={onLinkOpenChange}>
        <IconTooltip
          label={m.form_format_link({ shortcut: shortcutLabel("K") })}
        >
          <PopoverTrigger render={<ToolbarButton active={active.link} />}>
            <LinkIcon />
          </PopoverTrigger>
        </IconTooltip>
        <PopoverContent
          align="start"
          finalFocus={(closeType) =>
            closeType === KEYBOARD_CLOSE ? editor.view.dom : false
          }
        >
          <PopoverTitle className="sr-only">
            {m.form_link_address_label()}
          </PopoverTitle>
          <LinkForm
            editor={editor}
            onDone={() => {
              onLinkOpenChange(false);
              editor.commands.focus();
            }}
          />
        </PopoverContent>
      </Popover>
    </Toolbar.Root>
  );
}
