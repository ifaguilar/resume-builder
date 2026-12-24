export type Box = { left: number; top: number; right: number; bottom: number };
export type Size = { width: number; height: number };

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}

export function litBox(box: Box, padding: number, { width, height }: Size) {
  return {
    left: clamp(box.left - padding, width),
    top: clamp(box.top - padding, height),
    right: clamp(box.right + padding, width),
    bottom: clamp(box.bottom + padding, height),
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
