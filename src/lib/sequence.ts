import { FRAME_COUNT, frameColorUrl, frameDepthUrl } from "../config";

export interface FramePair {
  color: HTMLImageElement;
  depth: HTMLImageElement;
}

function loadCorsImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

export class Sequence {
  private frames: Array<FramePair | null>;
  private pending: Array<Promise<FramePair | null> | null>;
  private failed: boolean[];
  private disposed = false;
  private batchTimer: number | null = null;

  constructor() {
    this.frames = new Array<FramePair | null>(FRAME_COUNT).fill(null);
    this.pending = new Array<Promise<FramePair | null> | null>(FRAME_COUNT).fill(null);
    this.failed = new Array<boolean>(FRAME_COUNT).fill(false);
  }

  start(onFrameZeroSettled: (ok: boolean) => void): void {
    this.loadFrame(0).then((pair) => {
      if (this.disposed) return;
      onFrameZeroSettled(pair !== null);
      this.loadPriorityBatches();
    });
  }

  request(index: number): void {
    if (this.disposed) return;
    if (index < 0 || index >= FRAME_COUNT) return;
    if (this.frames[index] || this.pending[index] || this.failed[index]) return;
    void this.loadFrame(index);
  }

  getNearest(index: number): FramePair | null {
    const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
    if (this.frames[clamped]) return this.frames[clamped];

    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const left = clamped - offset;
      if (left >= 0 && this.frames[left]) return this.frames[left];
      const right = clamped + offset;
      if (right < FRAME_COUNT && this.frames[right]) return this.frames[right];
    }
    return null;
  }

  dispose(): void {
    this.disposed = true;
    if (this.batchTimer !== null) {
      window.clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
  }

  private loadFrame(index: number): Promise<FramePair | null> {
    if (this.frames[index]) return Promise.resolve(this.frames[index]);
    if (this.failed[index]) return Promise.resolve(null);
    const existing = this.pending[index];
    if (existing) return existing;

    const job = Promise.all([
      loadCorsImage(frameColorUrl(index)),
      loadCorsImage(frameDepthUrl(index)),
    ])
      .then(([color, depth]) => {
        this.pending[index] = null;
        if (this.disposed) return null;
        const pair: FramePair = { color, depth };
        this.frames[index] = pair;
        return pair;
      })
      .catch((err: unknown) => {
        this.pending[index] = null;
        this.failed[index] = true;
        if (!this.disposed) {
          console.warn(`[Alpha.Project] Frame ${index} failed to load`, err);
        }
        return null;
      });

    this.pending[index] = job;
    return job;
  }

  private async loadPriorityBatches(): Promise<void> {
    const firstEnd = Math.min(8, FRAME_COUNT - 1);
    const firstBatch: Array<Promise<FramePair | null>> = [];
    for (let i = 1; i <= firstEnd; i++) {
      firstBatch.push(this.loadFrame(i));
    }
    await Promise.all(firstBatch);
    if (this.disposed) return;

    let cursor = 9;
    while (cursor < FRAME_COUNT && !this.disposed) {
      await new Promise<void>((resolve) => {
        this.batchTimer = window.setTimeout(() => {
          this.batchTimer = null;
          resolve();
        }, 20);
      });
      if (this.disposed) return;

      const batch: Array<Promise<FramePair | null>> = [];
      const end = Math.min(cursor + 3, FRAME_COUNT - 1);
      for (let i = cursor; i <= end; i++) {
        batch.push(this.loadFrame(i));
      }
      await Promise.all(batch);
      cursor += 4;
    }
  }
}