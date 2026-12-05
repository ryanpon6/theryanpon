import { useEffect, useRef, useState } from "react";

type Photo = readonly [string, string, string, number, number];

type Bit = { x: number; y: number; r: number; g: number; b: number; jx: number; jy: number; phase: number };

function coverDraw(img: HTMLImageElement, w: number, h: number, ctx: CanvasRenderingContext2D) {
  const ir = img.width / img.height;
  const cr = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > cr) {
    sw = img.height * cr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / cr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

function sample(img: HTMLImageElement, w: number, h: number, gap: number): Bit[] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(w));
  canvas.height = Math.max(1, Math.floor(h));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  coverDraw(img, canvas.width, canvas.height, ctx);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const bits: Bit[] = [];
  for (let y = gap / 2; y < canvas.height; y += gap) {
    for (let x = gap / 2; x < canvas.width; x += gap) {
      const i = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
      if (data[i + 3] < 20) continue;
      bits.push({
        x,
        y,
        r: data[i],
        g: data[i + 1],
        b: data[i + 2],
        jx: (Math.random() - 0.5) * canvas.width * 0.7,
        jy: (Math.random() - 0.5) * canvas.height * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  return bits;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

export function PhotoField({
  photos,
  onOpen,
}: {
  photos: readonly Photo[];
  onOpen: (index: number, from: { top: number; left: number; width: number; height: number }) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const centerRef = useRef<HTMLImageElement>(null);
  const indexRef = useRef(0);
  const shiftRef = useRef(0);
  const dirRef = useRef(1);
  const busy = useRef(false);
  const clouds = useRef(new Map<string, Bit[]>());
  const layout = useRef({ w: 0, h: 0, cardW: 0, cardH: 0, gap: 0, dpr: 1 });
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [shift, setShift] = useState(0);
  const [dir, setDir] = useState(1);
  const [reduce, setReduce] = useState(false);
  const [box, setBox] = useState({ cardW: 280, cardH: 360, gap: 48 });
  const wake = useRef<(() => void) | null>(null);

  useEffect(() => {
    const plate = new Image();
    plate.src = "/media/r6-back.png";
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const stageEl = stage;
    const surface = canvas;
    const draw = ctx;
    let dead = false;
    let frame = 0;

    function measure() {
      const rect = stageEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const narrow = rect.width < 700;
      const cardW = Math.min(rect.width * (narrow ? 0.5 : 0.36), 400);
      const cardH = rect.height * (narrow ? 0.86 : 0.82);
      const gap = cardW * (narrow ? 0.12 : 0.18);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      const prev = layout.current;
      if (prev.w === rect.width && prev.h === rect.height && prev.dpr === dpr) return;
      surface.width = width;
      surface.height = height;
      layout.current = { w: rect.width, h: rect.height, cardW, cardH, gap, dpr };
      clouds.current.clear();
      setBox({ cardW, cardH, gap });
    }

    const loading = new Set<string>();

    async function cloudFor(src: string) {
      const { cardW, cardH, dpr } = layout.current;
      const key = `${src}:${Math.round(cardW)}x${Math.round(cardH)}`;
      const cached = clouds.current.get(key);
      if (cached) return cached;
      if (loading.has(key)) return [];
      loading.add(key);
      try {
        const img = await loadImage(src);
        if (dead) return [];
        const bits = sample(img, cardW * dpr, cardH * dpr, Math.max(3, Math.round(2.6 * dpr)));
        clouds.current.set(key, bits);
        return bits;
      } finally {
        loading.delete(key);
      }
    }

    let running = false;
    function loop(now: number) {
      if (dead) return;
      running = true;
      const { w, h, cardW, cardH, gap, dpr } = layout.current;
      if (Math.abs(shiftRef.current) < 0.012) {
        draw.clearRect(0, 0, surface.width, surface.height);
        running = false;
        return;
      }
      draw.clearRect(0, 0, surface.width, surface.height);
      const step = Math.max(1.5, Math.round(1.6 * dpr));
      for (const slot of [-1, 0, 1]) {
        const pos = slot - shiftRef.current * dirRef.current;
        if (Math.abs(pos) > 1.65) continue;
        const photo = photos[(indexRef.current + slot + photos.length) % photos.length];
        const bits = clouds.current.get(`${`/img/${photo[0]}-800.webp`}:${Math.round(cardW)}x${Math.round(cardH)}`);
        if (!bits) {
          void cloudFor(`/img/${photo[0]}-800.webp`);
          continue;
        }
        const assemble = Math.max(0, 1 - Math.abs(pos));
        const spread = 1 - assemble;
        if (spread < 0.04) continue;
        const originX = (w / 2 + pos * (cardW + gap) - cardW / 2) * dpr;
        const originY = ((h - cardH) / 2) * dpr;
        draw.globalAlpha = 0.55 + assemble * 0.45;
        for (const bit of bits) {
          const feather = Math.sin(now / 360 + bit.phase) * (8 + spread * 18) * dpr;
          const x = originX + bit.x + bit.jx * spread;
          const y = originY + bit.y + bit.jy * spread * 0.85 + feather * spread;
          draw.fillStyle = `rgb(${bit.r},${bit.g},${bit.b})`;
          draw.fillRect(x, y, step, step);
        }
      }
      draw.globalAlpha = 1;
      frame = requestAnimationFrame(loop);
    }
    wake.current = () => {
      if (dead || running) return;
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stageEl);
    measure();
    return () => {
      dead = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [photos, reduce]);

  function go(next: number) {
    const count = photos.length;
    const target = (next + count) % count;
    if (reduce) {
      indexRef.current = target;
      setIndex(target);
      return;
    }
    if (busy.current || target === indexRef.current) return;
    const forward = (target - indexRef.current + count) % count;
    const backward = (indexRef.current - target + count) % count;
    const signed = forward <= backward ? 1 : -1;
    dirRef.current = signed;
    setDir(signed);
    busy.current = true;
    shiftRef.current = 0.02;
    wake.current?.();
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      const value = ease(t);
      shiftRef.current = value;
      setShift(value);
      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }
      indexRef.current = target;
      shiftRef.current = 0;
      busy.current = false;
      setIndex(target);
      setShift(0);
    };
    requestAnimationFrame(step);
  }

  const count = photos.length;

  function openCurrent() {
    const rect = centerRef.current?.getBoundingClientRect();
    const from = rect
      ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
      : { top: window.innerHeight * 0.2, left: window.innerWidth * 0.3, width: window.innerWidth * 0.4, height: window.innerHeight * 0.4 };
    onOpen(indexRef.current, from);
  }

  return (
    <div className="field">
      <div
        className="field-stage"
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label={photos[index][1]}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(index + 1);
          if (event.key === "ArrowLeft") go(index - 1);
          if (event.key === "Enter") openCurrent();
        }}
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, moved: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current && Math.abs(event.clientX - drag.current.x) > 8) drag.current.moved = true;
        }}
        onPointerUp={(event) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 48) {
            go(index + (dx < 0 ? 1 : -1));
            return;
          }
          if (start.moved) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const mid = rect.width / 2;
          const half = box.cardW / 2;
          if (x < mid - half) go(index - 1);
          else if (x > mid + half) go(index + 1);
          else openCurrent();
        }}
      >
        <canvas ref={canvasRef} aria-hidden="true" />
        {[-1, 0, 1].map((slot) => {
          const photo = photos[(index + slot + count) % count];
          const pos = slot - shift * dir;
          const assemble = Math.max(0, 1 - Math.abs(pos));
          const moving = Math.abs(shift) > 0.02;
          const scale = Math.abs(pos) < 0.12 ? 1 : 0.9;
          const width = box.cardW * scale;
          const height = box.cardH * scale;
          const opacity = reduce
            ? Math.abs(pos) < 0.2 ? 1 : 0.72
            : !moving
              ? 1
              : assemble < 0.4
                ? 0
                : (assemble - 0.4) / 0.6;
          if (!reduce && Math.abs(pos) > 1.35) return null;
          const left = `calc(50% + ${pos} * (${box.cardW}px + ${box.gap}px) - ${width / 2}px)`;
          return (
            <img
              key={photo[0] + slot}
              ref={slot === 0 ? centerRef : undefined}
              className="field-shot"
              src={`/img/${photo[0]}-800.webp`}
              alt=""
              draggable={false}
              style={{
                width,
                height,
                left,
                top: `calc(50% - ${height / 2}px)`,
                opacity,
                zIndex: Math.abs(pos) < 0.2 ? 2 : 1,
              }}
            />
          );
        })}
      </div>
      <div className="field-bar">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous photograph">
          ←
        </button>
        <p aria-live="polite">{photos[index][1]}</p>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next photograph">
          →
        </button>
      </div>
      <p className="field-hint">{index + 1} of {count} · Drag sideways. Tap the sharp photo to open it.</p>
    </div>
  );
}

const SLOT = { l: 0.098, t: 0.454, w: 0.527, h: 0.393 };
const SCREEN = SLOT.w / SLOT.h;

function closeUp() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vw >= 760) {
    const margin = 36;
    const body = { l: 0, t: 0.135, r: 0.998, b: 0.865 };
    const bodyW = body.r - body.l;
    const bodyH = body.b - body.t;
    let stage = Math.min((vw - margin * 2) / bodyW, (vh - margin * 2) / bodyH);
    const stageLeft = (vw - stage * bodyW) / 2 - stage * body.l;
    const stageTop = (vh - stage * bodyH) / 2 - stage * body.t;
    return {
      left: stageLeft + SLOT.l * stage,
      top: stageTop + SLOT.t * stage,
      width: stage * SLOT.w,
      height: stage * SLOT.h,
    };
  }
  let width = Math.min(vw * 0.96, 1100);
  width *= 0.9;
  const height = width / SCREEN;
  return { top: (vh - height) / 2, left: (vw - width) / 2, width, height };
}

export function CameraPlay({
  src,
  alt,
  from,
  onClose,
  onStep,
}: {
  src: string;
  alt: string;
  from: { top: number; left: number; width: number; height: number };
  onClose: () => void;
  onStep: (dir: -1 | 1) => void;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const frame = useRef(from);
  const [box, setBox] = useState(from);
  const [on, setOn] = useState(false);
  const [nudge, setNudge] = useState<"" | "l" | "r">("");
  const drag = useRef<{ x: number; y: number } | null>(null);

  if (typeof window !== "undefined" && frame.current === from) frame.current = closeUp();

  function step(dir: -1 | 1) {
    setNudge(dir < 0 ? "l" : "r");
    onStep(dir);
    window.setTimeout(() => setNudge(""), 320);
  }

  useEffect(() => {
    frame.current = closeUp();
    let raf = 0;
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => setOn(true));
    });
    const id = window.setTimeout(() => setBox(frame.current), 30);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const shot = on ? frame.current : box;
  const stageW = shot.width / SLOT.w;
  const stageH = shot.height / SLOT.h;

  return (
    <div className={`cam${on ? " on" : ""}`} role="dialog" aria-modal="true" aria-label={alt}>
      <img className="cam-blur" src={src} alt="" />
      <div className="cam-veil" />
      <button type="button" className="cam-close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <img className={`cam-fly${nudge ? ` nudge-${nudge}` : ""}`} src={src} alt="" style={{ top: box.top - 3, left: box.left - 3, width: box.width + 6, height: box.height + 6 }} />
      <div
        className="cam-stage"
        style={{ left: shot.left - SLOT.l * stageW, top: shot.top - SLOT.t * stageH, width: stageW, height: stageH }}
      >
        <img className="cam-plate" src="/media/r6-back.png" alt="" />
        <div
          className="cam-slot"
          ref={slotRef}
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            const start = drag.current;
            drag.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 36) step(dx < 0 ? 1 : -1);
          }}
        />
        <div className="cam-dial">
          <button type="button" aria-label="Previous photograph" onClick={() => step(-1)} />
          <button type="button" aria-label="Next photograph" onClick={() => step(1)} />
        </div>
      </div>
      <button
        type="button"
        className="cam-edge prev"
        aria-label="Previous photograph"
        style={{ left: shot.left - 56, top: shot.top + shot.height / 2 }}
        onClick={() => step(-1)}
      >
        ‹
      </button>
      <button
        type="button"
        className="cam-edge next"
        aria-label="Next photograph"
        style={{ left: shot.left + shot.width + 12, top: shot.top + shot.height / 2 }}
        onClick={() => step(1)}
      >
        ›
      </button>
    </div>
  );
}
