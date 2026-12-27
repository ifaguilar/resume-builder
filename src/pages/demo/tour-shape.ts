export type Box = { left: number; top: number; right: number; bottom: number };
export type Size = { width: number; height: number };

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function litBox(box: Box, padding: number, within: Box) {
  return {
    left: clamp(box.left - padding, within.left, within.right),
    top: clamp(box.top - padding, within.top, within.bottom),
    right: clamp(box.right + padding, within.left, within.right),
    bottom: clamp(box.bottom + padding, within.top, within.bottom),
  } satisfies Box;
}

function roundedBox({ left, top, right, bottom }: Box, radius: number) {
  const corner = `a${radius} ${radius} 0 0 1 `;
  return [
    `M${left + radius} ${top}H${right - radius}`,
    `${corner}${radius} ${radius}V${bottom - radius}`,
    `${corner}-${radius} ${radius}H${left + radius}`,
    `${corner}-${radius} -${radius}V${top + radius}`,
    `${corner}${radius} -${radius}Z`,
  ].join("");
}

export function dimPath(
  boxes: readonly Box[],
  radius: number,
  { width, height }: Size,
) {
  const holes = boxes.map((box) => roundedBox(box, radius));
  return [`M0 0H${width}V${height}H0Z`, ...holes].join("");
}
