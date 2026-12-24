import { useEffect, useRef, useState } from 'react';

/** Arrivals decelerate: fast at first, settling at the end, never overshooting. */
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/** The value `progress` (0..1) of the way from one number to another, eased. */
export function tween(from: number, to: number, progress: number): number {
  if (progress >= 1) return to;
  if (progress <= 0) return from;
  return from + (to - from) * easeOut(progress);
}

/** True when the person asked the system for less motion, and in tests, where nothing waits for a frame. */
export function motionReduced(): boolean {
  if (import.meta.env.MODE === 'test') return true;
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** How long a figure takes to arrive at its value, and a chart to draw itself. */
export const ARRIVAL_MS = 650;

/**
 * A number on its way to `value`: from zero when it first appears and from the previous value when it changes
 * (another period, a saved transaction). With reduced motion it is the value at once.
 */
export function useCountUp(value: number, duration = ARRIVAL_MS): number {
  const [shown, setShown] = useState(() => (motionReduced() ? value : 0));
  const current = useRef(shown);

  useEffect(() => {
    const from = current.current;
    if (motionReduced() || from === value) {
      current.current = value;
      setShown(value);
      return;
    }
    let frame = 0;
    const started = performance.now();
    const step = (now: number) => {
      const next = tween(from, value, (now - started) / duration);
      current.current = next;
      setShown(next);
      if (next !== value) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return shown;
}

/** Props for the series of a chart (recharts): it draws itself once when it appears, unless motion is reduced. */
export function chartArrival() {
  return {
    isAnimationActive: !motionReduced(),
    animationDuration: ARRIVAL_MS + 150,
    animationEasing: 'ease-out',
  } as const;
}
