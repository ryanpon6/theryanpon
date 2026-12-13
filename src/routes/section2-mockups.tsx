import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import "@/fix.css";
import "@/section2.css";
import { emptyHours, type ChapterId, type HourMap, type HourPick } from "@/components/section2/chapters";
import { MockupDock, type MockupId } from "@/components/section2/dock";
import { RunwayStage } from "@/components/section2/runway-stage";
import { SiteHeader, UntouchedHero } from "@/components/section2/site-chrome";
import { playRunway } from "@/components/section2/runway";

function parseM(value: unknown): MockupId {
  const number = typeof value === "number" ? value : Number(value);
  return number === 2 ? 2 : 1;
}

export const Route = createFileRoute("/section2-mockups")({
  validateSearch: (search: Record<string, unknown>) => ({ m: parseM(search.m) }),
  head: () => ({
    meta: [
      { title: "Section 2 mockups | Ryan Pon" },
      {
        name: "description",
        content:
          "Two Section 2 concepts for theryanpon.com. Scroll out of the hero and play each one.",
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
  const [hours, setHours] = useState<HourMap>(emptyHours);

  function stop() {
    stopPlay.current?.();
    stopPlay.current = null;
    setPlaying(false);
  }

  function select(next: MockupId) {
    stop();
    void navigate({ to: "/section2-mockups", search: { m: next }, replace: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  function play() {
    const el = runway.current;
    if (!el) return;
    if (playing) {
      stop();
      return;
    }
    setPlaying(true);
    stopPlay.current = playRunway(el, () => {
      stopPlay.current = null;
      setPlaying(false);
    });
  }

  function onHour(id: ChapterId, value: HourPick) {
    setHours((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="fix home s2-lab">
      <SiteHeader />
      <main id="start">
        <UntouchedHero />
        <RunwayStage
          key={m}
          mock={m === 1 ? "cards" : "scenes"}
          runwayRef={(node) => {
            runway.current = node;
          }}
          hours={hours}
          onHour={onHour}
          onInteract={stop}
        />
      </main>
      <MockupDock active={m} playing={playing} onSelect={select} onPlay={play} />
    </div>
  );
}
