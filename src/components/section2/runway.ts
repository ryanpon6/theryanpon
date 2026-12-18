export function smoothstep(edge0: number, edge1: number, x: number) {
  const span = edge1 - edge0 || 1;
  const t = Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

/** Phone layout. Desktop (900px and up) keeps the rAF-throttled runway. */
export function runwayIsMobile() {
  return window.matchMedia("(max-width: 899px)").matches;
}

export function bindRunway(el: HTMLElement, onProgress?: (progress: number) => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 899px)");
  let frame = 0;
  const update = () => {
    frame = 0;
    const reduced = media.matches;
    // On a phone the sticky cover is 100dvh, which moves with the URL bar.
    // Measure that box so the bands finish opening while the cover is still pinned.
    const pin = mobile.matches ? el.querySelector(".s2-pin") : null;
    const pinHeight = pin?.getBoundingClientRect().height ?? 0;
    const view = mobile.matches
      ? pinHeight || window.visualViewport?.height || window.innerHeight
      : window.innerHeight;
    const max = el.offsetHeight - view;
    const progress =
      reduced || max <= 0 ? 1 : Math.min(1, Math.max(0, -el.getBoundingClientRect().top / max));
    el.style.setProperty("--p", progress.toFixed(4));
    onProgress?.(progress);
  };
  const onScroll = () => {
    // Touch scrolling on phones often defers rAF until the finger lifts, so the
    // bands would jump open instead of tracking the scroll. Paint in the scroll
    // event there. Desktop stays on the animation frame.
    if (mobile.matches) {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      update();
      return;
    }
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  media.addEventListener("change", update);
  mobile.addEventListener("change", onScroll);
  const viewport = window.visualViewport;
  if (viewport) {
    viewport.addEventListener("scroll", onScroll);
    viewport.addEventListener("resize", onScroll);
  }
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    media.removeEventListener("change", update);
    mobile.removeEventListener("change", onScroll);
    if (viewport) {
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("resize", onScroll);
    }
    if (frame) window.cancelAnimationFrame(frame);
  };
}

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
