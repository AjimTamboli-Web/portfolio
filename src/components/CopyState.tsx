import { Fragment } from "react";
import type { CSSProperties, RefObject } from "react";
import styles from "./CopyState.module.css";

export interface CopyStateProps {
  sectionRef: RefObject<HTMLElement | null>;
  headingTag: "h1" | "h2";
  line1: string;
  line2: string;
  paragraph: string;
  ctaLabel?: string;
  ctaHref?: string;
  isHero?: boolean;
  isFinal?: boolean;
  introStarted?: boolean;
  ctaDownload?: string;
  ctaCursorLabel?: string;
}

export function CopyState({
  sectionRef,
  headingTag,
  line1,
  line2,
  paragraph,
  ctaLabel,
  ctaHref,
  isHero = false,
  isFinal = false,
  introStarted = false,
  ctaDownload,
  ctaCursorLabel,
}: CopyStateProps) {
  const words1 = line1.split(" ");
  const words2 = line2.split(" ");
  const Heading = headingTag;

  const sectionClasses = [
    styles.section,
    isHero ? styles.hero : styles.scrollBlock,
    isFinal ? styles.final : "",
    isHero && introStarted ? styles.intro : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section ref={sectionRef} className={sectionClasses}>
      <Heading className={styles.headline}>
        <span className={`trim sans ${styles.line1}`}>
          {words1.map((word, idx) => (
            <Fragment key={`l1-${idx}`}>
              {idx > 0 ? " " : null}
              <span
                data-word
                className={styles.word}
                style={{ "--i": idx } as CSSProperties}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </span>

        <span className={`trim serif ${styles.line2}`}>
          {words2.map((word, idx) => (
            <Fragment key={`l2-${idx}`}>
              {idx > 0 ? " " : null}
              <span
                data-word
                className={styles.word}
                style={{ "--i": words1.length + idx } as CSSProperties}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      </Heading>

      <div data-detail className={styles.detail}>
        <p className={styles.paragraph}>{paragraph}</p>
       {ctaLabel && ctaHref ? (
  <a
    href={ctaHref}
    download={ctaDownload}
    data-cursor-label={ctaCursorLabel ?? "Enter"}
    className={styles.cta}
  >
    {ctaLabel}
  </a>
) : null}
      </div>
    </section>
  );
}