import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import "@/fix.css";
import "@/section2.css";
import { SiteHeader, UntouchedHero } from "@/components/section2/site-chrome";
import { NightPortal } from "@/components/section2/night-portal";
import { ApertureFan } from "@/components/section2/aperture-fan";
import { ExplodedEngine } from "@/components/section2/exploded-engine";
import { MockupDock, type MockupId } from "@/components/section2/dock";
import { playRunway } from "@/components/section2/runway";

function parseM(value: unknown): MockupId {
  const number = typeof value === "number" ? value : Number(value);
  return number === 2 || number === 3 ? number : 1;
}

export const Route = createFileRoute("/section2-mockups")({
  validateSearch: (search: Record<string, unknown>) => ({ m: parseM(search.m) }),
  head: () => ({
    meta: [
      { title: "Section 2 mockups | Ryan Pon" },
      {
        name: "description",
        content: "Three cinematic Section 2 concepts for theryanpon.com. Scroll out of the hero and play each one.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Section2Mockups,
});

function Section2Mockups() {
  const { m } = Route.useSearch();
  const navigate = useNavigate();
  const runway = useRef<HTMLElement | null>(null);
  const stopPlay = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playToken, setPlayToken] = useState(0);

  function select(next: MockupId) {
    stopPlay.current?.();
    stopPlay.current = null;
    setPlaying(false);
    void navigate({ to: "/section2-mockups", search: { m: next }, replace: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  function play() {
    const el = runway.current;
    if (!el) return;
    if (playing) {
      stopPlay.current?.();
      stopPlay.current = null;
      setPlaying(false);
      return;
    }
    setPlaying(true);
    if (m === 2) setPlayToken((token) => token + 1);
    stopPlay.current = playRunway(el, () => {
      stopPlay.current = null;
      setPlaying(false);
    });
  }

  return (
    <div className="fix home s2-lab">
      <SiteHeader />
      <main id="start">
        <UntouchedHero />
        {m === 1 ? <NightPortal runwayRef={(node) => { runway.current = node; }} /> : null}
        {m === 2 ? <ApertureFan runwayRef={(node) => { runway.current = node; }} playToken={playToken} /> : null}
        {m === 3 ? <ExplodedEngine runwayRef={(node) => { runway.current = node; }} /> : null}
      </main>
      <MockupDock active={m} playing={playing} onSelect={select} onPlay={play} />
    </div>
  );
}
