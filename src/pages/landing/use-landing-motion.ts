import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { RefObject } from "react";

import { COUNT_DURATION_S, VIEW_AMOUNT } from "#/pages/landing/constants";

export function usePlayOnce(ref: RefObject<Element | null>) {
  const inView = useInView(ref, { once: true, amount: VIEW_AMOUNT });
  const reduced = useReducedMotion() ?? false;
  return { started: inView || reduced, reduced };
}

export function useCountedNumber(
  from: number,
  to: number,
  started: boolean,
  reduced: boolean,
): number {
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (!started || reduced) {
      return undefined;
    }
    const controls = animate(from, to, {
      duration: COUNT_DURATION_S,
      ease: "easeOut",
      onUpdate: (current) => setValue(Math.round(current)),
    });
    return () => controls.stop();
  }, [started, reduced, from, to]);
  return reduced ? to : value;
}

export function useTypedText(
  text: string,
  started: boolean,
  reduced: boolean,
  stepMs: number,
): string {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started || reduced) {
      return undefined;
    }
    const timer = setInterval(() => {
      setCount((current) => Math.min(current + 1, text.length));
    }, stepMs);
    return () => clearInterval(timer);
  }, [started, reduced, text.length, stepMs]);
  return reduced ? text : text.slice(0, count);
}

export function useTicker(
  running: boolean,
  stepMs: number,
  limit: number,
  loop: boolean,
): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const timer = setInterval(() => {
      setTick((current) =>
        loop ? (current + 1) % limit : Math.min(current + 1, limit - 1),
      );
    }, stepMs);
    return () => clearInterval(timer);
  }, [running, stepMs, limit, loop]);
  return tick;
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function useScrolled(): boolean {
  return useSyncExternalStore(subscribeToScroll, () => window.scrollY > 0);
}
