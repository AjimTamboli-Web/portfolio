export const FRAME_COUNT = 120;
export const SCROLL_SMOOTHING = 0.09; // per 60 fps frame
export const DEPTH_STRENGTH = { x: 0.0144, y: 0.0108 };
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2; // per 60 fps frame

export const TIMING = {
  // in scroll progress 0…1
  hero: { exit: [0.16, 0.28] as const },
  mid: { enter: [0.38, 0.46] as const, exit: [0.58, 0.68] as const },
  cards: { enter: [0.76, 0.84] as const },
  final: { enter: [0.82, 0.9] as const },
};

export const ENTER_RISE = 24;
export const EXIT_LIFT = -16; // design px
export const MIN_LOADER_MS = 1500;
export const LOADER_TIMEOUT_MS = 8000;
export const BURN_MS = 1150;
export const INTRO_AT_MS = 760;
export const PILL_BLUR = 16;
export const CARD_BLUR = 24; // CSS px

export const ASSET_BASE = "https://assets.uberdesigner.ai/alpha-project";
export const LOGO_URL = `${ASSET_BASE}/logo.svg`;
export const MENU_ICON_URL = `${ASSET_BASE}/menu.svg`;

export function frameColorUrl(index: number): string {
  return `${ASSET_BASE}/cave-${String(index).padStart(3, "0")}.jpg`;
}

export function frameDepthUrl(index: number): string {
  return `${ASSET_BASE}/depth-${String(index).padStart(3, "0")}.webp`;
}