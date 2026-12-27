import { cn } from "cn";
import { use, useId } from "react";
import type { ReactNode } from "react";

import type { CvSectionId } from "#/features/resume/constants";
import {
  isShownSection,
  moveShownSection,
  sectionSetting,
  updateSection,
} from "#/features/resume/section-settings";
import type {
  SectionSetting,
  Settings,
} from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import { ReorderMenu } from "#/shared/components/reorder-menu";
import { SortableItemContext } from "#/shared/components/sortable-item-context";
import { SortableItem, SortableList } from "#/shared/components/sortable-list";
import { Checkbox } from "#/shared/components/ui/checkbox";
import { FieldDescription } from "#/shared/components/ui/field";
import { Label } from "#/shared/components/ui/label";

type SectionRowProps = {
  name: string;
  section: SectionSetting;
  grip: ReactNode;
  onChange: (change: (section: SectionSetting) => SectionSetting) => void;
};

function SectionRow({ name, section, grip, onChange }: SectionRowProps) {
  const item = use(SortableItemContext);
  const id = useId();

  return (
    <div
      ref={item?.ref}
      className={cn(
        "flex items-center gap-2 rounded-xl border bg-card py-2 pr-2 pl-1 data-dnd-placeholder:visible! data-dnd-placeholder:border-transparent data-dnd-placeholder:bg-primary/5 data-dnd-placeholder:outline-2 data-dnd-placeholder:-outline-offset-2 data-dnd-placeholder:outline-primary/50 data-dnd-placeholder:outline-dashed data-dnd-placeholder:*:invisible",
        item?.isDragging && "relative z-10 shadow-lg ring-2 ring-primary/30",
      )}
    >
      {grip}
      <Checkbox
        id={id}
        checked={section.visible}
        aria-label={m.design_show_section({ name })}
        onCheckedChange={(visible) =>
          onChange((current) =>
            sectionSetting(current.id, visible, current.title),
          )
        }
      />
      <Label
        htmlFor={id}
        className={cn(
          "block min-w-0 flex-1 truncate leading-5",
          !section.visible && "text-muted-foreground",
        )}
      >
        {name}
      </Label>
    </div>
  );
}

export function SectionsField({
  sections,
  titles,
  addedSections,
  onChange,
}: {
  sections: SectionSetting[];
  titles: Record<CvSectionId, string>;
  addedSections: Settings["addedSections"];
  onChange: (change: (sections: SectionSetting[]) => SectionSetting[]) => void;
}) {
  const announce = use(AnnounceContext);
  const isShown = (id: CvSectionId) => isShownSection(id, addedSections);
  const [fixed, ...rest] = sections;
  const movable = rest.filter((section) => isShown(section.id));

  function nameOf(section: SectionSetting) {
    return section.title ?? titles[section.id];
  }

  function change(id: CvSectionId) {
    return (update: (section: SectionSetting) => SectionSetting) =>
      onChange((current) => updateSection(current, id, update));
  }

  function move(from: number, to: number) {
    const section = movable[from];
    if (section === undefined) {
      return;
    }
    onChange((current) => moveShownSection(current, isShown, from, to));
    announce(
      m.design_section_moved({
        name: nameOf(section),
        position: to + 1,
        count: movable.length,
      }),
    );
  }

  return (
    <>
      <FieldDescription>{m.design_sections_tip()}</FieldDescription>
      <div className="flex flex-col gap-2">
        {fixed === undefined ? null : (
          <SectionRow
            name={nameOf(fixed)}
            section={fixed}
            grip={<span aria-hidden className="size-8 shrink-0" />}
            onChange={change(fixed.id)}
          />
        )}
        <SortableList onMove={move}>
          {movable.map((section, index) => (
            <SortableItem
              key={section.id}
              id={section.id}
              index={index}
              count={movable.length}
              onMove={move}
            >
              <SectionRow
                name={nameOf(section)}
                section={section}
                grip={
                  <ReorderMenu
                    label={m.design_reorder_section({
                      name: nameOf(section),
                    })}
                  />
                }
                onChange={change(section.id)}
              />
            </SortableItem>
          ))}
        </SortableList>
      </div>
    </>
  );
}
