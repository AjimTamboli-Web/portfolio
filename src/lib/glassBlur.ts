export function renderGlassBlur(stage: HTMLElement, cave: HTMLCanvasElement): void {
  if (!cave.width || !cave.height) return;
  const src = cave.getBoundingClientRect();
  if (!src.width || !src.height) return;
  const scale = cave.width / src.width;

  for (const canvas of stage.querySelectorAll<HTMLCanvasElement>("canvas[data-blur]")) {
    const host = canvas.parentElement;
    if (!host) continue;
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(host).visibility === "hidden") continue;

    const blur = Number(canvas.dataset.blur);
    const pad = blur * 2;
    const cssW = r.width + pad * 2;
    const cssH = r.height + pad * 2;
    const w = Math.max(1, Math.round(cssW * scale));
    const h = Math.max(1, Math.round(cssH * scale));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    Object.assign(canvas.style, {
      left: `${-pad}px`,
      top: `${-pad}px`,
      width: `${cssW}px`,
      height: `${cssH}px`,
    });

    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.filter = `blur(${blur * scale}px)`;
    ctx.drawImage(cave, -(r.left - src.left - pad) * scale, -(r.top - src.top - pad) * scale);
    ctx.filter = "none";
  }
}