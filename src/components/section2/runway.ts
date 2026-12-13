export function smoothstep(edge0: number, edge1: number, x: number) {
  const span = edge1 - edge0 || 1;
  const t = Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

export function bindRunway(el: HTMLElement, onProgress?: (progress: number) => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  const update = () => {
    frame = 0;
    const reduced = media.matches;
    const max = el.offsetHeight - window.innerHeight;
    const progress = reduced || max <= 0 ? 1 : Math.min(1, Math.max(0, -el.getBoundingClientRect().top / max));
    el.style.setProperty("--p", progress.toFixed(4));
    onProgress?.(progress);
  };
  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  media.addEventListener("change", update);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    media.removeEventListener("change", update);
    if (frame) window.cancelAnimationFrame(frame);
  };
}

export const PLAY_MS = 14000;

/** Share of the runway used to open the split headline before the four chapters. */
export const OPEN_AT = 0.18;

const CHAPTER_SPAN = (1 - OPEN_AT) / 4;

export function chapterAt(progress: number) {
  if (progress <= OPEN_AT) return 0;
  return Math.min(3, Math.floor((progress - OPEN_AT) / CHAPTER_SPAN));
}

export function progressForChapter(index: number) {
  return OPEN_AT + (index + 0.45) * CHAPTER_SPAN;
}

/** Gentle whole-runway parallax, with no jump when the chapter changes. */
export function driftFor(progress: number) {
  return (progress - 0.5) * 0.85;
}

export function playRunway(el: HTMLElement, onDone?: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const top = el.getBoundingClientRect().top + window.scrollY;
  const end = Math.max(0, top + el.offsetHeight - window.innerHeight);
  if (media.matches) {
    window.scrollTo({ top: end, behavior: "auto" });
    onDone?.();
    return () => {};
  }
  const origin = window.scrollY;
  const atEnd = origin > end - 12;
  const into = Math.max(0, top - 8);
  const parkedAbove = !atEnd && origin < into - 40;
  const from = atEnd ? Math.max(0, top - window.innerHeight * 0.15) : Math.max(origin, into);
  const to = Math.max(from + 1, end);
  const leadMs = parkedAbove ? 700 : 0;
  const start = performance.now();
  let frame = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const tick = (now: number) => {
    if (stopped) return;
    const elapsed = now - start;
    if (elapsed < leadMs) {
      const lead = ease(elapsed / leadMs);
      window.scrollTo(0, origin + (into - origin) * lead);
      frame = requestAnimationFrame(tick);
      return;
    }
    const t = Math.min(1, (elapsed - leadMs) / PLAY_MS);
    window.scrollTo(0, from + (to - from) * ease(t));
    if (t < 1) frame = requestAnimationFrame(tick);
    else {
      stop();
      onDone?.();
    }
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  frame = requestAnimationFrame(tick);
  return stop;
}
