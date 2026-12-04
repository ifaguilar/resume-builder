import {
  Accessibility,
  PointerActivationConstraints,
  PointerSensor,
} from "@dnd-kit/dom";
import { isSortable } from "@dnd-kit/dom/sortable";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { AnimatePresence, useIsPresent } from "motion/react";
import type { ReactNode } from "react";

import { SortableItemContext } from "#/shared/components/sortable-item-context";
import {
  DRAG_ACTIVATION_DISTANCE_PX,
  LIST_DURATION_MS,
  LIST_EASING,
  MIN_SORTABLE_ITEMS,
  TOUCH_DRAG_DELAY_MS,
  TOUCH_DRAG_TOLERANCE_PX,
  TOUCH_POINTER_TYPE,
} from "#/shared/constants";
import { cssEasing } from "#/shared/lib/motion-transitions";

const SORTABLE_TRANSITION = {
  duration: LIST_DURATION_MS,
  easing: cssEasing(LIST_EASING),
  idle: true,
};

const SENSORS = [
  PointerSensor.configure({
    activationConstraints: (event) =>
      event.pointerType === TOUCH_POINTER_TYPE
        ? [
            new PointerActivationConstraints.Delay({
              value: TOUCH_DRAG_DELAY_MS,
              tolerance: TOUCH_DRAG_TOLERANCE_PX,
            }),
          ]
        : [
            new PointerActivationConstraints.Distance({
              value: DRAG_ACTIVATION_DISTANCE_PX,
            }),
          ],
  }),
];

function withoutAccessibility<T>(plugins: T[]): T[] {
  return plugins.filter((plugin) => plugin !== Accessibility);
}

type SortableListProps = {
  onMove: (from: number, to: number) => void;
  children: ReactNode;
};

export function SortableList({ onMove, children }: SortableListProps) {
  return (
    <DragDropProvider
      sensors={SENSORS}
      plugins={withoutAccessibility}
      onDragEnd={(event) => {
        const { source } = event.operation;
        if (event.canceled || !isSortable(source)) {
          return;
        }
        if (source.initialIndex !== source.index) {
          onMove(source.initialIndex, source.index);
        }
      }}
    >
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </DragDropProvider>
  );
}

type SortableItemProps = {
  id: number | string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  children: ReactNode;
};

export function SortableItem({
  id,
  index,
  count,
  onMove,
  children,
}: SortableItemProps) {
  const isPresent = useIsPresent();
  const { ref, handleRef, isDragging } = useSortable({
    id,
    index,
    transition: SORTABLE_TRANSITION,
    disabled: count < MIN_SORTABLE_ITEMS || !isPresent,
  });

  return (
    <SortableItemContext
      value={{
        ref,
        handleRef,
        isDragging,
        isPresent,
        index,
        count,
        move: (to) => onMove(index, to),
      }}
    >
      {children}
    </SortableItemContext>
  );
}
