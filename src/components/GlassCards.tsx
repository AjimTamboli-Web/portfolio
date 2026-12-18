import type { RefObject } from "react";
import { CARD_BLUR } from "../config";
import { PROFILE, PROJECTS } from "../data/portfolio";
import styles from "./GlassCards.module.css";

export interface GlassCardsProps {
  containerRef: RefObject<HTMLDivElement | null>;
}

const CARD_POSITIONS = [styles.left, styles.right, styles.rightTop];

export function GlassCards({ containerRef }: GlassCardsProps) {
  return (
    <div ref={containerRef} className={styles.container}>
     {PROJECTS.map((project, index) => (
  <article
    key={project.title}
    className={`${styles.card} ${CARD_POSITIONS[index] ?? styles.rightTop}`}
  >
    <canvas className={styles.glassCanvas} data-blur={CARD_BLUR} aria-hidden="true" />
    <div className={styles.body}>
      <h3 className={styles.title}>{project.title}</h3>
      <p className={styles.text}>{project.description}</p>

      <div className={styles.links}>
        {project.live ? (
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Live"
            className={`${styles.linkBtn} ${styles.liveBtn}`}
          >
            Live Demo ↗
          </a>
        ) : null}

        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          data-cursor-label="Code"
          className={styles.linkBtn}
        >
          GitHub
        </a>
      </div>
    </div>
  </article>
))}
      {PROFILE.aiImageUrl ? (
        <figure className={styles.avatarCard}>
          <img src={PROFILE.aiImageUrl} alt={PROFILE.name} className={styles.avatarImg} />
        </figure>
      ) : null}
    </div>
  );
}