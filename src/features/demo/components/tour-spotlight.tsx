import { dimPath } from "#/features/demo/tour-shape";
import type { Box, Size } from "#/features/demo/tour-shape";

const CORNER_RADIUS_PX = 10;

export function TourSpotlight({
  target,
  alsoLit,
  size,
}: {
  target: Box;
  alsoLit: Box | undefined;
  size: Size;
}) {
  const { left, top, right, bottom } = target;
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 size-full fill-black/50"
      >
        <path
          fillRule="evenodd"
          d={dimPath(
            alsoLit ? [target, alsoLit] : [target],
            CORNER_RADIUS_PX,
            size,
          )}
          className="pointer-events-auto"
          onMouseDown={(event) => event.preventDefault()}
        />
      </svg>
      <div
        aria-hidden
        className="pointer-events-none fixed z-50 rounded-lg ring-2 ring-primary ring-inset"
        style={{ left, top, width: right - left, height: bottom - top }}
      />
    </>
  );
}
