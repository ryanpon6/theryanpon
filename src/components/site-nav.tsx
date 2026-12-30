import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouterState } from "@tanstack/react-router";
import "@/site-nav.css";

export type SiteLink = {
  href: string;
  label: string;
  current?: boolean;
};

const SERVICES = [
  {
    href: "/ai-for-contractors",
    title: "For Contractors",
    body: "Quotes, crew schedules, timesheets and invoices.",
  },
  {
    href: "/ai-for-small-business",
    title: "For Small Business",
    body: "Customer info, bookings, invoices and follow-ups.",
  },
] as const;

function pathOf(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function SiteNav({
  scrolled,
  links,
  cta,
  hireHref,
  logoHref = "/",
}: {
  scrolled: boolean;
  links: SiteLink[];
  cta: { href: string; label: string; className?: string };
  hireHref: string;
  logoHref?: string;
}) {
  const pathname = pathOf(useRouterState({ select: (state) => state.location.pathname }));
  const headerRef = useRef<HTMLElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstServiceRef = useRef<HTMLAnchorElement>(null);
  const focusPanel = useRef(false);
  const panelId = useId();
  const menuId = useId();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const servicesOpen = pinned || hover;

  useEffect(() => {
    if (!servicesOpen || !focusPanel.current) return;
    focusPanel.current = false;
    firstServiceRef.current?.focus();
  }, [servicesOpen]);

  useEffect(() => {
    if (!servicesOpen && !menuOpen) return;
    function onPointer(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (headerRef.current?.contains(target)) return;
      setHover(false);
      setPinned(false);
      setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setHover(false);
      setPinned(false);
      setMenuOpen(false);
      if (servicesOpen) triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, servicesOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 861px)");
    const onChange = () => {
      if (media.matches) setMenuOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function closeAll() {
    setHover(false);
    setPinned(false);
    setMenuOpen(false);
  }

  function onServiceKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!servicesOpen) return;
    const linksInPanel = servicesRef.current?.querySelectorAll<HTMLAnchorElement>("a");
    if (!linksInPanel?.length) return;
    const items = [...linksInPanel];
    const index = items.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = index < 0 ? 0 : (index + 1) % items.length;
      items[next]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = index <= 0 ? items.length - 1 : index - 1;
      items[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  const serviceCards = (setRef: boolean) =>
    SERVICES.map((service, index) => {
      const current = pathname === service.href;
      return (
        <a
          key={service.href}
          ref={setRef && index === 0 ? firstServiceRef : undefined}
          className="svc-card"
          href={service.href}
          aria-current={current ? "page" : undefined}
          onClick={closeAll}
        >
          <span className="svc-copy">
            <strong>{service.title}</strong>
            <span>{service.body}</span>
          </span>
          <span className="svc-go" aria-hidden="true">
            →
          </span>
        </a>
      );
    });

  return (
    <>
      <header className={`top${scrolled ? " scrolled" : ""}`} ref={headerRef}>
        <div className="wrap">
          <a className="logo" href={logoHref}>
            ryan pon
          </a>
          <ul className="nav">
            {links.map((link) => {
              const current = link.current || pathOf(link.href) === pathname;
              return (
                <li key={link.href}>
                  <a href={link.href} aria-current={current ? "page" : undefined}>
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="top-actions">
            <div
              className={`svc${servicesOpen ? " is-open" : ""}`}
              ref={servicesRef}
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
              onKeyDown={onServiceKey}
            >
              <button
                ref={triggerRef}
                type="button"
                className="nav-ghost svc-btn"
                aria-expanded={servicesOpen}
                aria-controls={panelId}
                aria-haspopup="true"
                onClick={() => {
                  setPinned((open) => !open);
                  setHover(false);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown") return;
                  event.preventDefault();
                  event.stopPropagation();
                  if (servicesOpen) {
                    firstServiceRef.current?.focus();
                    return;
                  }
                  focusPanel.current = true;
                  setPinned(true);
                }}
              >
                Services
                <span className="svc-caret" aria-hidden="true" />
              </button>
              <div className="svc-panel" id={panelId} hidden={!servicesOpen}>
                <div className="svc-panel-inner" role="group" aria-label="Services">
                  {serviceCards(true)}
                </div>
              </div>
            </div>
            <a className={`pill desk-cta${cta.className ? ` ${cta.className}` : ""}`} href={cta.href}>
              {cta.label}
            </a>
            <button
              type="button"
              className="nav-ghost menu-btn"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
        <div className="mobile-menu" id={menuId} hidden={!menuOpen}>
          <ul>
            {links.map((link) => {
              const current = link.current || pathOf(link.href) === pathname;
              return (
                <li key={link.href}>
                  <a href={link.href} aria-current={current ? "page" : undefined} onClick={closeAll}>
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="mobile-menu-label">Services</p>
          <div className="mobile-services">{serviceCards(false)}</div>
        </div>
      </header>
      <nav className="thumb-dock" aria-label="Services">
        <a href="/ai-for-contractors" aria-current={pathname === "/ai-for-contractors" ? "page" : undefined}>
          Contractors
        </a>
        <a href="/ai-for-small-business" aria-current={pathname === "/ai-for-small-business" ? "page" : undefined}>
          Small Biz
        </a>
        <a className="hire" href={hireHref}>
          Hire me
        </a>
      </nav>
    </>
  );
}
