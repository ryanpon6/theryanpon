import { useEffect, useRef, useState } from "react";

type Photo = readonly [string, string, string, number, number];

type Bit = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  r: number;
  g: number;
  b: number;
  tr: number;
  tg: number;
  tb: number;
};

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

function sample(img: HTMLImageElement, w: number, h: number, gap: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  coverDraw(img, w, h, ctx);
  const data = ctx.getImageData(0, 0, w, h).data;
  const points: { x: number; y: number; r: number; g: number; b: number }[] = [];
  for (let y = gap / 2; y < h; y += gap) {
    for (let x = gap / 2; x < w; x += gap) {
      const i = (Math.floor(y) * w + Math.floor(x)) * 4;
      if (data[i + 3] < 16) continue;
      points.push({ x, y, r: data[i], g: data[i + 1], b: data[i + 2] });
    }
  }
  return points;
}

export function PhotoField({ photos, onOpen }: { photos: readonly Photo[]; onOpen: (index: number) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bits = useRef<Bit[]>([]);
  const frame = useRef(0);
  const gapRef = useRef(8);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [reduce, setReduce] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const surface = canvas;
    const stage = wrap;
    const draw = ctx;
    let dead = false;
    const cache = new Map<string, HTMLImageElement>();

    function load(src: string) {
      const found = cache.get(src);
      if (found) return Promise.resolve(found);
      return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          cache.set(src, img);
          resolve(img);
        };
        img.onerror = () => reject(new Error(src));
        img.src = src;
      });
    }

    function fit() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.max(1, Math.floor(rect.width * dpr));
      surface.height = Math.max(1, Math.floor(rect.height * dpr));
      gapRef.current = Math.max(6, Math.round(7 * dpr));
      return { w: surface.width, h: surface.height, gap: gapRef.current };
    }

    function kick() {
      if (frame.current) return;
      const loop = () => {
        const gap = gapRef.current;
        const block = Math.max(2, gap - 2);
        draw.clearRect(0, 0, surface.width, surface.height);
        let moving = false;
        for (const bit of bits.current) {
          bit.x += (bit.tx - bit.x) * 0.16;
          bit.y += (bit.ty - bit.y) * 0.16;
          bit.r += (bit.tr - bit.r) * 0.2;
          bit.g += (bit.tg - bit.g) * 0.2;
          bit.b += (bit.tb - bit.b) * 0.2;
          if (Math.abs(bit.tx - bit.x) > 0.7 || Math.abs(bit.ty - bit.y) > 0.7) moving = true;
          draw.fillStyle = `rgb(${bit.r | 0},${bit.g | 0},${bit.b | 0})`;
          draw.fillRect(bit.x - block / 2, bit.y - block / 2, block, block);
        }
        frame.current = moving ? requestAnimationFrame(loop) : 0;
      };
      frame.current = requestAnimationFrame(loop);
    }

    async function show(i: number, scatter: number) {
      const photo = photos[i];
      if (!photo) return;
      try {
        const img = await load(`/img/${photo[0]}-800.webp`);
        if (dead) return;
        const { w, h, gap } = fit();
        const points = sample(img, w, h, gap);
        bits.current = points.map((point, n) => {
          const prev = bits.current[n];
          const born = !prev;
          return {
            x: born ? point.x + (Math.random() - 0.5) * 200 : prev.x + (Math.random() - 0.5) * scatter,
            y: born ? point.y + (Math.random() - 0.5) * 160 : prev.y + (Math.random() - 0.5) * scatter * 0.75,
            tx: point.x,
            ty: point.y,
            r: prev?.r ?? point.r,
            g: prev?.g ?? point.g,
            b: prev?.b ?? point.b,
            tr: point.r,
            tg: point.g,
            tb: point.b,
          };
        });
        kick();
      } catch {
        /* keep the last frame */
      }
    }

    const api = { show };
    (stage as HTMLDivElement & { __show?: typeof show }).__show = api.show;
    const observer = new ResizeObserver(() => show(indexRef.current, 0));
    observer.observe(stage);
    show(indexRef.current, 220);
    return () => {
      dead = true;
      observer.disconnect();
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [photos, reduce]);

  function go(next: number) {
    const i = (next + photos.length) % photos.length;
    indexRef.current = i;
    setIndex(i);
    const wrap = wrapRef.current as (HTMLDivElement & { __show?: (i: number, scatter: number) => void }) | null;
    wrap?.__show?.(i, 110);
  }

  const photo = photos[index];

  return (
    <div className="field">
      <div
        className="field-stage"
        ref={wrapRef}
        tabIndex={0}
        role="group"
        aria-label={photo[1]}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(index + 1);
          if (event.key === "ArrowLeft") go(index - 1);
          if (event.key === "Enter") onOpen(index);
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
          if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
          else if (!start.moved) onOpen(index);
        }}
      >
        {reduce ? <img src={`/img/${photo[0]}-800.webp`} alt="" /> : <canvas ref={canvasRef} aria-hidden="true" />}
      </div>
      <div className="field-bar">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous photograph">
          ←
        </button>
        <p>{photo[1]}</p>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next photograph">
          →
        </button>
      </div>
      <p className="field-hint">
        {index + 1} of {photos.length} · Drag sideways. Tap the picture to open it.
      </p>
    </div>
  );
}
