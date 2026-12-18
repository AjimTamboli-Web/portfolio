import { useEffect, useRef } from "react";
import { CURSOR_SMOOTHING } from "../config";
import { damp } from "../lib/motion";
import styles from "./Cursor.module.css";

export interface CursorProps {
  introStarted: boolean;
}

export function Cursor({ introStarted }: CursorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const labelEl = labelRef.current;
    if (!root || !labelEl) return;

    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;
    let targetX = currentX;
    let targetY = currentY;
    let lastTime = performance.now();
    let rafId = 0;

    root.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      root.classList.add(styles.visible);
    };

    const onMouseLeave = () => {
      root.classList.remove(styles.visible);
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const interactive = target?.closest("a, button, [data-cursor-label]");
      if (interactive) {
        root.classList.add(styles.hover);
      } else {
        root.classList.remove(styles.hover);
      }

      const labeled = target?.closest<HTMLElement>("[data-cursor-label]");
      const text = labeled?.dataset.cursorLabel ?? "";
      if (text) {
        labelEl.textContent = text;
        root.classList.add(styles.hasLabel);
      } else {
        root.classList.remove(styles.hasLabel);
      }
    };

    const tick = (now: number) => {
      const dt = Math.max(0, now - lastTime);
      lastTime = now;
      currentX = damp(currentX, targetX, CURSOR_SMOOTHING, dt);
      currentY = damp(currentY, targetY, CURSOR_SMOOTHING, dt);
      root.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("pointerover", onPointerOver);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-ready={introStarted ? "true" : "false"}
      className={styles.cursor}
    >
      <span className={styles.ring} />
      <span className={styles.dot} />
      <span ref={labelRef} className={styles.label} />
    </div>
  );
}