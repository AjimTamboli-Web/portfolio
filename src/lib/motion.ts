import { ENTER_RISE, EXIT_LIFT } from "../config";

export interface Timing {
  readonly enter?: readonly [number, number];
  readonly exit?: readonly [number, number];
}

export interface StateStyle {
  opacity: number;
  y: number;
  visible: boolean;
}

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, factor: number, dtMs: number): number {
  const clampedDt = clamp(dtMs, 0, 100);
  const k = 1 - Math.pow(1 - factor, clampedDt / 16.67);
  return lerp(current, target, k);
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function invLerp(a: number, b: number, v: number): number {
  return clamp((v - a) / (b - a || 1));
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function stateStyle(progress: number, { enter, exit }: Timing): StateStyle {
  let opacity = 1;
  let y = 0;

  if (enter && progress < enter[1]) {
    const t = smoothstep(invLerp(enter[0], enter[1], progress));
    opacity = t;
    y = lerp(ENTER_RISE, 0, t);
  } else if (exit && progress > exit[0]) {
    const t = smoothstep(invLerp(exit[0], exit[1], progress));
    opacity = 1 - t;
    y = lerp(0, EXIT_LIFT, t);
  }

  return { opacity, y, visible: opacity > 0.002 };
}