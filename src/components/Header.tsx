import { MENU_ICON_URL, PILL_BLUR } from "../config";
import { PROFILE } from "../data/portfolio";
import styles from "./Header.module.css";

export interface HeaderProps {
  revealed: boolean;
}

export function Header({ revealed }: HeaderProps) {
  return (
    <header className={`${styles.header} ${revealed ? styles.revealed : ""}`}>
      <a href="#" className={styles.logoLink} aria-label={PROFILE.name}>
        <span style={{ fontSize: "calc(22 * var(--u))", letterSpacing: "-0.03em" }}>
          {PROFILE.brand}
        </span>
      </a>

      <div className={styles.actions}>
        <nav className={styles.pill} aria-label="Main">
          <canvas className={styles.glassCanvas} data-blur={PILL_BLUR} aria-hidden="true" />
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className={styles.link}>
            GitHub
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className={styles.link}>
            LinkedIn
          </a>
          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeFileName}
            className={`${styles.link} ${styles.active}`}
          >
            Resume
          </a>
        </nav>

        <div className={styles.menuPair}>
          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeFileName}
            className={styles.menuLabel}
            style={{ display: "grid", placeItems: "center" }}
          >
            CV
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className={styles.menuRound}
            aria-label="Open GitHub"
          >
            <img className={styles.menuIcon} src={MENU_ICON_URL} alt="" />
          </a>
        </div>
      </div>
    </header>
  );
}