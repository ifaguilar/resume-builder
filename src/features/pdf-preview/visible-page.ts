export function mostVisiblePage(
  visibleHeights: readonly number[],
  current: number,
): number {
  let best = current;
  let bestHeight = 0;
  visibleHeights.forEach((height, index) => {
    if (height > bestHeight) {
      best = index;
      bestHeight = height;
    }
  });
  return best;
}
