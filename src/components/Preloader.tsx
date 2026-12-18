import type { RefObject } from "react";
import styles from "./Preloader.module.css";

export type Phase = "loading" | "burning" | "ready" | "done";

export interface PreloaderProps {
  phase: Phase;
  burnHostRef: RefObject<HTMLDivElement | null>;
  countRef: RefObject<HTMLSpanElement | null>;
  barRef: RefObject<HTMLDivElement | null>;
}

export function Preloader({ phase, burnHostRef, countRef, barRef }: PreloaderProps) {
  const uiLeaving = phase !== "loading";
  const isDone = phase === "done";
  const isReducedReady = phase === "ready" || phase === "done";

  const rootClasses = [
    styles.preloader,
    isDone ? styles.done : "",
    isReducedReady ? styles.reducedReady : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClasses}>
      <div ref={burnHostRef} className={styles.burnHost} />

      <div className={`${styles.ui} ${uiLeaving ? styles.uiOut : ""}`}>
        <p className={`trim serif ${styles.counter}`} role="status" aria-label="Loading">
          <span ref={countRef}>0</span>%
        </p>

        <div className={styles.track}>
          <div ref={barRef} className={styles.bar} />
        </div>
      </div>
    </div>
  );
}