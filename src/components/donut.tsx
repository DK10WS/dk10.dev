import { useEffect, useRef } from "react";
import type { Theme } from "../lib/parse-site";

const TAU = Math.PI * 2;
const CHARS = ".,:;~=+*#$@";
const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

type Shape = {
  pos: Float32Array;
  nrm: Float32Array;
  count: number;
};

type DonutController = {
  setPaused: (value: boolean) => void;
  refreshColor: () => void;
  destroy: () => void;
};

function hash(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function torusPoint(t: number, r: number): number[] {
  const ct = Math.cos(t);
  const st = Math.sin(t);
  const radial = 1.55 + 0.55 * ct;
  return [
    radial * Math.cos(r),
    0.55 * st,
    radial * Math.sin(r),
    ct * Math.cos(r),
    st,
    ct * Math.sin(r),
  ];
}

function blobPoint(t: number, r: number): number[] {
  const half = t / 2;
  const st = Math.sin(half);
  const x = st * Math.cos(r);
  const y = Math.cos(half);
  const z = st * Math.sin(r);
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const az = Math.abs(z);
  const m = Math.max(ax, ay, az) || 1;
  const s = 1.2 / m;
  return [
    x * s,
    y * s,
    z * s,
    ax === m ? Math.sign(x) : 0,
    ay === m ? Math.sign(y) : 0,
    az === m ? Math.sign(z) : 0,
  ];
}

function sampleShape(
  shape: (t: number, r: number) => number[],
  across: number,
  around: number,
): Shape {
  const count = across * around;
  const pos = new Float32Array(count * 3);
  const nrm = new Float32Array(count * 3);
  let offset = 0;

  for (let i = 0; i < across; i++) {
    for (let j = 0; j < around; j++) {
      const point = shape((i / across) * TAU, (j / around) * TAU);
      pos[offset] = point[0] ?? 0;
      pos[offset + 1] = point[1] ?? 0;
      pos[offset + 2] = point[2] ?? 0;
      nrm[offset] = point[3] ?? 0;
      nrm[offset + 1] = point[4] ?? 0;
      nrm[offset + 2] = point[5] ?? 0;
      offset += 3;
    }
  }

  return { pos, nrm, count };
}

function smoothstep(value: number): number {
  return value * value * (3 - 2 * value);
}

function morphAt(time: number): number {
  const phase = time % 9;
  if (phase < 3) return 0;
  if (phase < 4.5) return smoothstep((phase - 3) / 1.5);
  if (phase < 7.5) return 1;
  return 1 - smoothstep((phase - 7.5) / 1.5);
}

function createDonut(canvas: HTMLCanvasElement): DonutController | null {
  const canvasContext = canvas.getContext("2d");
  if (!canvasContext) return null;
  const ctx = canvasContext;

  let cols = 0;
  let rows = 0;
  let cellW = 8;
  let cellH = 11;
  let buffer: string[] = [];
  let zbuffer = new Float32Array(0);
  let projX = new Float32Array(0);
  let projY = new Float32Array(0);
  let projDepth = new Float32Array(0);
  let color = "rgba(41, 41, 41, 0.5)";
  let dpr = 1;
  let paused = document.documentElement.dataset.motionPaused === "true";
  let visible = true;
  let raf = 0;
  let lastDraw = 0;
  let clock = 1.2;
  let startTime = 0;
  let revealStart = 0;
  let revealed = false;
  let destroyed = false;

  const torus = sampleShape(torusPoint, 72, 180);
  const blob = sampleShape(blobPoint, 72, 180);
  const reduceMotion = window.matchMedia(REDUCE_MOTION);

  function readColor() {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue("--art-color")
      .trim();
    if (value) color = value;
  }

  function draw(time: number) {
    if (!cols || !rows) return;

    const width = cols * cellW;
    const height = rows * cellH;
    ctx.clearRect(0, 0, width + cellW, height + cellH);
    ctx.fillStyle = color;
    ctx.textBaseline = "top";

    const morph = morphAt(time);
    const angleX = time * 0.6;
    const angleY = time * 0.35;
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const count = torus.count;
    let maxX = 0.001;
    let maxY = 0.001;

    const lightX = -0.42;
    const lightY = 0.5;
    const lightZ = 0.76;

    // Pass 1: morph, rotate and project to a normalized screen plane.
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      const x =
        (torus.pos[j] ?? 0) +
        ((blob.pos[j] ?? 0) - (torus.pos[j] ?? 0)) * morph;
      const y =
        (torus.pos[j + 1] ?? 0) +
        ((blob.pos[j + 1] ?? 0) - (torus.pos[j + 1] ?? 0)) * morph;
      const z =
        (torus.pos[j + 2] ?? 0) +
        ((blob.pos[j + 2] ?? 0) - (torus.pos[j + 2] ?? 0)) * morph;

      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;

      const depth = 5 - z2;
      if (depth < 1) {
        projDepth[i] = -1;
        continue;
      }

      const sx = x2 / depth;
      const sy = y1 / depth;
      projX[i] = sx;
      projY[i] = sy;
      projDepth[i] = depth;

      if (Math.abs(sx) > maxX) maxX = Math.abs(sx);
      if (Math.abs(sy) > maxY) maxY = Math.abs(sy);
    }

    const scale = Math.min((width * 0.46) / maxX, (height * 0.46) / maxY);

    // Pass 2: rasterize with a z-buffer and shade with a light ray.
    buffer.fill(" ");
    zbuffer.fill(Infinity);

    for (let k = 0; k < count; k++) {
      const depthValue = projDepth[k] ?? -1;
      if (depthValue < 0) continue;

      const px = cols / 2 + ((projX[k] ?? 0) * scale) / cellW;
      const py = rows / 2 - ((projY[k] ?? 0) * scale) / cellH;
      const cx = Math.floor(px);
      const cy = Math.floor(py);
      if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;

      const index = cy * cols + cx;
      if (depthValue >= (zbuffer[index] ?? Infinity)) continue;

      const n = k * 3;
      let nx =
        (torus.nrm[n] ?? 0) +
        ((blob.nrm[n] ?? 0) - (torus.nrm[n] ?? 0)) * morph;
      let ny =
        (torus.nrm[n + 1] ?? 0) +
        ((blob.nrm[n + 1] ?? 0) - (torus.nrm[n + 1] ?? 0)) * morph;
      let nz =
        (torus.nrm[n + 2] ?? 0) +
        ((blob.nrm[n + 2] ?? 0) - (torus.nrm[n + 2] ?? 0)) * morph;

      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const ny1 = ny * cosX - nz * sinX;
      const nz1 = ny * sinX + nz * cosX;
      const nx2 = nx * cosY + nz1 * sinY;
      const nz2 = -nx * sinY + nz1 * cosY;

      const light = nx2 * lightX + ny1 * lightY + nz2 * lightZ;
      const lum = 0.18 + Math.max(0, light) * 0.9;
      const charIndex = Math.max(
        0,
        Math.min(CHARS.length - 1, Math.floor(lum * CHARS.length)),
      );

      zbuffer[index] = depthValue;
      buffer[index] = CHARS[charIndex] ?? " ";
    }

    const reveal =
      revealed || reduceMotion.matches || paused
        ? 1
        : Math.min(1, (performance.now() - revealStart) / 700);

    for (let row = 0; row < rows; row++) {
      let line = "";

      for (let col = 0; col < cols; col++) {
        let character = buffer[row * cols + col] ?? " ";
        if (reveal < 1 && hash(row * 17.3 + col * 5.7) > reveal) {
          character = " ";
        }
        line += character;
      }

      ctx.fillText(line, 0, row * cellH);
    }

    if (reveal >= 1) revealed = true;
  }

  function resize() {
    if (destroyed) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fontSize = rect.width < 640 ? 8 : 11;
    const fontFamily =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-mono")
        .trim() || "monospace";
    ctx.font = `${fontSize}px ${fontFamily}`;

    cellW = Math.max(4.5, ctx.measureText("M").width);
    cellH = fontSize * 1.12;
    cols = Math.max(24, Math.floor(rect.width / cellW));
    rows = Math.max(16, Math.floor(rect.height / cellH));

    const size = cols * rows;
    buffer = new Array<string>(size);
    zbuffer = new Float32Array(size);
    projX = new Float32Array(torus.count);
    projY = new Float32Array(torus.count);
    projDepth = new Float32Array(torus.count);

    readColor();
    draw(clock);
  }

  function loop(now: number) {
    raf = 0;
    if (!visible || destroyed) return;

    clock = (now - startTime) / 1000;
    if (now - lastDraw > 32) {
      draw(clock);
      lastDraw = now;
    }
    raf = window.requestAnimationFrame(loop);
  }

  function update() {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }

    if (destroyed) return;

    if (visible && !paused && !reduceMotion.matches) {
      if (!startTime) {
        startTime = performance.now();
      } else {
        startTime = performance.now() - clock * 1000;
      }
      raf = window.requestAnimationFrame(loop);
    } else {
      draw(clock);
    }
  }

  function setPaused(value: boolean) {
    paused = value;
    update();
  }

  function refreshColor() {
    readColor();
    draw(clock);
  }

  readColor();
  revealStart = performance.now();
  resize();

  const resizeObserver =
    "ResizeObserver" in window
      ? new ResizeObserver(() => window.requestAnimationFrame(resize))
      : null;

  if (resizeObserver) {
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }

  const visibilityObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          update();
        })
      : null;

  visibilityObserver?.observe(canvas);

  function onVisibilityChange() {
    if (document.hidden) {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    } else {
      update();
    }
  }

  function onMotionChange() {
    update();
  }

  document.addEventListener("visibilitychange", onVisibilityChange);
  reduceMotion.addEventListener("change", onMotionChange);
  document.fonts.ready.then(() => {
    if (!destroyed) resize();
  });

  update();

  function destroy() {
    destroyed = true;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    visibilityObserver?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    reduceMotion.removeEventListener("change", onMotionChange);
  }

  return { setPaused, refreshColor, destroy };
}

type DonutArtProps = {
  theme: Theme;
  paused: boolean;
};

export function DonutArt({ theme, paused }: DonutArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<DonutController | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const controller = createDonut(canvas);
    controllerRef.current = controller;

    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    controllerRef.current?.refreshColor();
  }, [theme]);

  return <canvas ref={canvasRef} className="hero-art" aria-hidden="true" />;
}
