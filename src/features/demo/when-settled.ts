const CHECK_INTERVAL_MS = 30;
const STILL_CHECKS = 3;
const MAX_WAIT_MS = 5000;
const MAX_CHECKS = MAX_WAIT_MS / CHECK_INTERVAL_MS;

export function visibleElement(selector: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(selector)].find((element) =>
    element.checkVisibility(),
  );
}

function positionOf(element: HTMLElement | undefined): string | undefined {
  if (!element) {
    return undefined;
  }
  const { x, y, width, height } = element.getBoundingClientRect();
  return width > 0 ? [x, y, width, height].map(Math.round).join() : undefined;
}

export function whenSettled(
  selector: string,
  onSettled: (element: HTMLElement | undefined) => void,
): () => void {
  let last: string | undefined;
  let still = 0;
  let checks = 0;
  const timer = setInterval(() => {
    const element = visibleElement(selector);
    const position = positionOf(element);
    still = position !== undefined && position === last ? still + 1 : 0;
    last = position;
    checks += 1;
    if (still === STILL_CHECKS || checks > MAX_CHECKS) {
      clearInterval(timer);
      onSettled(still === STILL_CHECKS ? element : undefined);
    }
  }, CHECK_INTERVAL_MS);
  return () => clearInterval(timer);
}
