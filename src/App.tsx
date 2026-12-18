import { useEffect, useRef, useState } from "react";
import styles from "./App.module.css";
import { CopyState } from "./components/CopyState";
import { Cursor } from "./components/Cursor";
import { GlassCards } from "./components/GlassCards";
import { Header } from "./components/Header";
import { Preloader, type Phase } from "./components/Preloader";
import {
  BURN_MS,
  FRAME_COUNT,
  INTRO_AT_MS,
  LOADER_TIMEOUT_MS,
  MIN_LOADER_MS,
  POINTER_SMOOTHING,
  SCROLL_SMOOTHING,
  TIMING,
} from "./config";
import { PROFILE } from "./data/portfolio";
import { BurnRenderer } from "./lib/burnRenderer";
import { DepthRenderer } from "./lib/depthRenderer";
import { renderGlassBlur } from "./lib/glassBlur";
import { clamp, damp, easeInOutCubic, invLerp, stateStyle, type Timing } from "./lib/motion";
import { Sequence } from "./lib/sequence";

function applyState(el: HTMLElement | null, progress: number, timing: Timing, unit: number): boolean {
  if (!el) return false;
  const { opacity, y, visible } = stateStyle(progress, timing);
  el.style.opacity = String(opacity);
  el.style.transform = `translate3d(0, ${y * unit}px, 0)`;
  el.style.visibility = visible ? "visible" : "hidden";
  return visible;
}

function applyRevealWords(el: HTMLElement | null, progress: number, enter: readonly [number, number]): void {
  if (!el) return;
  const local = invLerp(enter[0], enter[1], progress);
  const words = el.querySelectorAll<HTMLElement>("[data-word]");
  const count = words.length;
  words.forEach((word, i) => {
    const reveal = clamp((local - (i / count) * 0.58) / 0.34);
    word.style.setProperty("--reveal", String(reveal));
  });
  const detail = el.querySelector<HTMLElement>("[data-detail]");
  if (detail) {
    detail.style.setProperty("--detail", String(clamp((local - 0.62) / 0.38)));
  }
}

export function App() {
  const [phase, setPhase] = useState<Phase>("loading");

  const mainRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const probeRef = useRef<HTMLDivElement | null>(null);
  const caveHostRef = useRef<HTMLDivElement | null>(null);
  const burnHostRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const midRef = useRef<HTMLElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const finalRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const main = mainRef.current;
    const stage = stageRef.current;
    const probe = probeRef.current;
    const caveHost = caveHostRef.current;
    const burnHost = burnHostRef.current;
    if (!main || !stage || !probe || !caveHost || !burnHost) return;

    let alive = true;
    const timers: number[] = [];

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (alive) fn();
      }, ms);
      timers.push(id);
      return id;
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    motionQuery.addEventListener("change", onMotionChange);

    const caveCanvas = document.createElement("canvas");
    caveCanvas.className = styles.caveCanvas;
    caveCanvas.setAttribute("role", "img");
    caveCanvas.setAttribute("aria-label", "Journey through an ice cave");
    caveHost.appendChild(caveCanvas);

    const burnCanvas = document.createElement("canvas");
    burnHost.appendChild(burnCanvas);

    let depthRenderer: DepthRenderer | null = null;
    let burnRenderer: BurnRenderer | null = null;

    try {
      depthRenderer = new DepthRenderer(caveCanvas);
    } catch (err) {
      console.error("[Portfolio] Cave WebGL initialization failed", err);
    }

    try {
      burnRenderer = new BurnRenderer(burnCanvas);
      burnRenderer.draw(0, performance.now() / 1000);
    } catch (err) {
      console.error("[Portfolio] Burn WebGL initialization failed", err);
    }

    let unit = probe.getBoundingClientRect().width / 100 || 1;
    const measureUnit = () => {
      const w = probe.getBoundingClientRect().width;
      if (w > 0) unit = w / 100;
    };

    let scrollTarget = 0;
    const updateScrollTarget = () => {
      const top = main.getBoundingClientRect().top;
      const range = Math.max(1, main.offsetHeight - window.innerHeight);
      scrollTarget = clamp(-top / range, 0, 1);
    };
    measureUnit();
    updateScrollTarget();

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTargetY = (0.5 - e.clientY / window.innerHeight) * 2;
    };
    const onPointerLeave = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
    };

    let frame0Done = false;
    let fontsDone = false;
    let ready = false;
    let loadingComplete = false;
    let burning = false;
    let burnStart = 0;

    const checkReady = () => {
      if (frame0Done && fontsDone) {
        ready = true;
      }
    };

    const sequence = new Sequence();
    sequence.start(() => {
      frame0Done = true;
      checkReady();
    });

    Promise.all([
      document.fonts.load('400 1em "Instrument Sans"'),
      document.fonts.load('italic 400 1em "Instrument Serif"'),
    ])
      .catch((err: unknown) => {
        console.warn("[Portfolio] Font load warning", err);
      })
      .finally(() => {
        fontsDone = true;
        checkReady();
      });

    schedule(() => {
      ready = true;
    }, LOADER_TIMEOUT_MS);

    const onResize = () => {
      measureUnit();
      updateScrollTarget();
      if (!loadingComplete && burnRenderer) {
        burnRenderer.draw(0, performance.now() / 1000);
      }
    };

    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onPointerLeave);

    const loadStart = performance.now();
    let lastNow = loadStart;
    let smoothProgress = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (!alive) return;
      const dt = Math.max(0, now - lastNow);
      lastNow = now;

      if (!loadingComplete) {
        const elapsed = Math.max(0, now - loadStart);
        const ratio = Math.min(elapsed / MIN_LOADER_MS, 1, ready ? 1 : 0.99);
        const value = Math.floor(ratio * 100);

        if (countRef.current) countRef.current.textContent = String(value);
        if (barRef.current) barRef.current.style.transform = `scaleX(${value / 100})`;

        if (elapsed >= MIN_LOADER_MS && ready) {
          loadingComplete = true;
          if (countRef.current) countRef.current.textContent = "100";
          if (barRef.current) barRef.current.style.transform = "scaleX(1)";

          if (reducedMotion) {
            setPhase("ready");
            schedule(() => {
              setPhase("done");
            }, 200);
          } else {
            burning = true;
            burnStart = now;
            setPhase("burning");
            schedule(() => {
              setPhase("ready");
            }, INTRO_AT_MS);
          }
        }
      }

      if (burning) {
        const burnElapsed = Math.max(0, now - burnStart);
        const linearT = Math.min(burnElapsed / BURN_MS, 1);
        const easedT = easeInOutCubic(linearT);
        burnRenderer?.draw(easedT, performance.now() / 1000);

        if (linearT >= 1) {
          burning = false;
          setPhase("done");
        }
      }

      smoothProgress = damp(smoothProgress, scrollTarget, SCROLL_SMOOTHING, dt);
      const targetPX = reducedMotion ? 0 : pointerTargetX;
      const targetPY = reducedMotion ? 0 : pointerTargetY;
      smoothPointerX = damp(smoothPointerX, targetPX, POINTER_SMOOTHING, dt);
      smoothPointerY = damp(smoothPointerY, targetPY, POINTER_SMOOTHING, dt);

      const frameIndex = Math.round(smoothProgress * (FRAME_COUNT - 1));
      sequence.request(frameIndex);
      const frame = sequence.getNearest(frameIndex);
      if (frame && depthRenderer) {
        depthRenderer.draw(frame, smoothPointerX, smoothPointerY);
      }

      applyState(heroRef.current, smoothProgress, TIMING.hero, unit);

      const midVisible = applyState(midRef.current, smoothProgress, TIMING.mid, unit);
      if (midVisible) {
        applyRevealWords(midRef.current, smoothProgress, TIMING.mid.enter);
      }

      applyState(cardsRef.current, smoothProgress, TIMING.cards, unit);

      const finalVisible = applyState(finalRef.current, smoothProgress, TIMING.final, unit);
      if (finalVisible) {
        applyRevealWords(finalRef.current, smoothProgress, TIMING.final.enter);
      }

      renderGlassBlur(stage, caveCanvas);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      for (const id of timers) window.clearTimeout(id);
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onPointerLeave);
      sequence.dispose();
      depthRenderer?.dispose();
      burnRenderer?.dispose();
      caveCanvas.remove();
      burnCanvas.remove();
    };
  }, []);

  const introStarted = phase === "ready" || phase === "done";

  return (
    <>
      <main ref={mainRef} className={styles.main}>
        <div ref={stageRef} className={styles.stage}>
          <div ref={probeRef} className={styles.unitProbe} aria-hidden="true" />
          <div ref={caveHostRef} className={styles.caveHost} />
          <div className={styles.shade} />

          <div className={styles.contentLayer}>
            <GlassCards containerRef={cardsRef} />

            <CopyState
              sectionRef={heroRef}
              headingTag="h1"
              line1="Ajim Tamboli."
              line2="Backend engineering."
              paragraph="Java 17, Spring Boot, PostgreSQL, Redis and React. Building reliable APIs and full-stack systems from Pune, India."
              ctaLabel="Download Resume"
              ctaHref={PROFILE.resumeUrl}
              ctaDownload={PROFILE.resumeFileName}
              ctaCursorLabel="Download"
              isHero
              introStarted={introStarted}
            />

            <CopyState
              sectionRef={midRef}
              headingTag="h2"
              line1="Java, Spring Boot"
              line2="built for scale."
              paragraph="From Spring Security & JWT to JPA query optimization, Redis caching, microservices, Docker and automated slice testing."
            />

            <CopyState
              sectionRef={finalRef}
              headingTag="h2"
              line1="Open to work."
              line2="Let's build."
              paragraph={`Immediate joiner · ${PROFILE.location} · Java Backend & Full Stack SDE roles.`}
              isFinal
            />
          </div>

          <Header revealed={introStarted} />

          <Preloader
            phase={phase}
            burnHostRef={burnHostRef}
            countRef={countRef}
            barRef={barRef}
          />
        </div>
      </main>

      <Cursor introStarted={introStarted} />
    </>
  );
}

export default App;