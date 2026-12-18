import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

const HEADER_OFFSET = 88;

/** Scroll a route hash to the target, under the fixed header, after layout settles. */
export function HashScroll() {
  const hash = useRouterState({ select: (state) => state.location.hash });

  useEffect(() => {
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    if (!id) return;

    let userMoved = false;
    const markMoved = () => {
      userMoved = true;
    };
    const scroll = () => {
      if (userMoved) return;
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      const next = Math.max(0, top);
      if (Math.abs(window.scrollY - next) < 2) return;
      window.scrollTo({ top: next, behavior: "auto" });
    };

    scroll();
    const timers = [40, 120, 320, 700, 1400].map((delay) => window.setTimeout(scroll, delay));
    const observer = new ResizeObserver(scroll);
    observer.observe(document.body);
    const stopWatch = window.setTimeout(() => observer.disconnect(), 2500);
    window.addEventListener("wheel", markMoved, { passive: true });
    window.addEventListener("touchmove", markMoved, { passive: true });
    window.addEventListener("keydown", markMoved);

    return () => {
      userMoved = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(stopWatch);
      observer.disconnect();
      window.removeEventListener("wheel", markMoved);
      window.removeEventListener("touchmove", markMoved);
      window.removeEventListener("keydown", markMoved);
    };
  }, [hash]);

  return null;
}
