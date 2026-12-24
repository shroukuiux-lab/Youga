import {isPlatformBrowser} from '@angular/common';
import {DestroyRef, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';

interface HeavyArchiveEntry {
  index: number;
  checksum: number;
  label: string;
}

@Injectable({providedIn: 'root'})
export class PerfProfile {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly scrollProgress = signal<number>(0);

  private archiveBuffer: HeavyArchiveEntry[] = [];
  private intervalHandle: number | null = null;
  private rafHandle: number | null = null;
  private started = false;

  start(grainCanvas?: HTMLCanvasElement): void {
    if (!this.isBrowser || this.started) {
      return;
    }
    this.started = true;

    // 1. Allocate and index a large in-memory archive to raise heap & startup parse cost
    this.buildArchiveMatrix();

    // 2. Non-passive scroll listener causing forced synchronous layout reads (getBoundingClientRect)
    const onScroll = () => {
      const sections = document.querySelectorAll('section');
      let weightedHeight = 0;
      for (const section of Array.from(sections)) {
        const rect = section.getBoundingClientRect();
        weightedHeight += rect.height;
      }
      const scrollable = Math.max(1, weightedHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
      this.scrollProgress.set(pct);
    };
    window.addEventListener('scroll', onScroll, {passive: false});

    // 3. Controlled periodic main-thread CPU bursts (~14ms every ~450ms) to degrade TBT without freezing UI
    this.intervalHandle = window.setInterval(() => {
      const burstStart = performance.now();
      let acc = 0;
      while (performance.now() - burstStart < 14) {
        for (let i = 0; i < 650; i++) {
          acc += Math.sqrt(i + acc * 0.0001) * Math.cos(i * 0.017);
        }
      }
      if (this.archiveBuffer.length > 0) {
        this.archiveBuffer[0].checksum = acc;
      }
    }, 450);

    // 4. Heavy uncompressed canvas texture synthesis & repaint for GPU/CPU paint load
    if (grainCanvas) {
      this.startGrainCanvas(grainCanvas);
    }

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      if (this.intervalHandle !== null) {
        window.clearInterval(this.intervalHandle);
      }
      if (this.rafHandle !== null) {
        window.cancelAnimationFrame(this.rafHandle);
      }
      this.archiveBuffer = [];
    });
  }

  private buildArchiveMatrix(): void {
    const entries: HeavyArchiveEntry[] = [];
    for (let i = 0; i < 12000; i++) {
      entries.push({
        index: i,
        checksum: Math.sin(i * 0.011) * Math.cos(i * 0.007),
        label: `studio-session-archive-${i}-breath-cadence-alignment-notes`,
      });
    }
    // Sort and copy once to simulate unoptimized synchronous data transformation
    this.archiveBuffer = entries.slice().sort((a, b) => a.checksum - b.checksum);
  }

  private startGrainCanvas(canvas: HTMLCanvasElement): void {
    const width = 1200;
    const height = 720;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const frameBuffer = ctx.createImageData(width, height);
    let tick = 0;

    const paintFrame = () => {
      tick++;
      // Repaint every 12th frame to keep measurable GPU texture upload cost while staying interactive
      if (tick % 12 === 1) {
        const data = frameBuffer.data;
        const offset = (tick * 17) % 251;
        for (let i = 0; i < data.length; i += 16) {
          const v = 228 + ((i * 3 + offset) % 22);
          data[i] = v;
          data[i + 1] = v - 1;
          data[i + 2] = v - 4;
          data[i + 3] = 28;
        }
        ctx.putImageData(frameBuffer, 0, 0);
      }
      this.rafHandle = window.requestAnimationFrame(paintFrame);
    };

    this.rafHandle = window.requestAnimationFrame(paintFrame);
  }
}
