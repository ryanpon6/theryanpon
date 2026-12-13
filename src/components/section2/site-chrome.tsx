import { useEffect, useRef, useState } from "react";

const WORDS = ["websites.", "quotes.", "projects.", "marketing.", "sales.", "apps.", "busywork."];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.querySelector<HTMLElement>("section.hero-scroll");
      const release = hero ? hero.offsetHeight - window.innerHeight : 8;
      setScrolled(window.scrollY > Math.max(8, release));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header className={`top${scrolled ? " scrolled" : ""}`}>
      <div className="wrap">
        <a className="logo" href="/#start">
          ryan pon
        </a>
        <ul className="nav">
          <li className="hide-m">
            <a href="/#broken">Fixes</a>
          </li>
          <li className="hide-m">
            <a href="/#story">Story</a>
          </li>
          <li className="hide-m">
            <a href="/#portal">Portal</a>
          </li>
          <li className="hide-m">
            <a href="/#skills">Skills</a>
          </li>
        </ul>
        <div className="top-actions">
          <a className="top-trades" href="/ai-for-contractors">
            <span className="hide-m">For contractors</span>
            <span className="show-m">For trades</span>
          </a>
          <a className="pill" href="/ai-for-contractors#contact">
            Hire me
          </a>
        </div>
      </div>
    </header>
  );
}

/** Same three-layer hero as the homepage. Scroll still drives `--p` only. */
export function UntouchedHero() {
  const heroRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (media.matches) {
        hero.style.setProperty("--p", "0");
        return;
      }
      const max = hero.offsetHeight - window.innerHeight;
      const next = max <= 0 ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / max));
      hero.style.setProperty("--p", next.toFixed(4));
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
  }, []);

  return (
    <section className="hero-scroll" ref={heroRef} aria-label="Introduction">
      <div className="hero-stage">
        <div className="hero-layer hero-bg">
          <img
            src="/img/hero-background-crisp.webp"
            alt=""
            width={2160}
            height={1567}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-layer hero-type">
          <h1>
            <span className="vh">Ryan Pon · Edmonton · Entrepreneur since 2009. </span>
            <span className="hero-fix">I fix</span>{" "}
            <span className="vh">websites, quotes, projects, marketing, sales, apps and busywork.</span>
            <span className="rot" aria-hidden="true">
              <span className={`rot-track${mounted ? "" : " still"}`}>
                {(mounted ? [...WORDS, WORDS[0]] : [WORDS[0]]).map((item, index) => (
                  <span key={`${item}-${index}`}>{item}</span>
                ))}
              </span>
            </span>
          </h1>
        </div>
        <div className="hero-layer hero-ryan">
          <img
            src="/img/hero-foreground-crisp.webp"
            alt="Ryan Pon, Edmonton entrepreneur and owner of Landscape Specialists Ltd., standing with arms crossed"
            width={2160}
            height={1567}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="hero-ui">
          <img className="hero-sign" src="/img/ryan-pon-signature.webp" alt="" width={600} height={319} />
          <p className="sub">
            The small, overlooked things that quietly slow a business down. They add up, and a lot of them can be automated now.
          </p>
          <div className="hero-actions">
            <a className="pill" href="/#broken">
              See what I fix
            </a>
            <a className="ghost" href="/#story">
              My story
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
