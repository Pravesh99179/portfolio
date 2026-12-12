import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLink, Button, IconButton, RollText } from "../design-system";
import { profile } from "../content/site";
import Clock from "./Clock";
import ThemeToggle from "./ThemeToggle";

const links = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/experience", label: "Experience" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Close the phone menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // While open: lock page scroll, close on Escape, and close if the viewport grows past phone width.
  useEffect(() => {
    if (!open) return;
    const top = header.current?.offsetHeight ?? 0;
    menu.current?.style.setProperty("--menu-top", `${top}px`);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 561px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    menu.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  // Slide the pill under a link. With no argument it returns to the current page's link.
  const moveTo = useCallback((el?: HTMLElement | null) => {
    const root = nav.current;
    const target = el ?? root?.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!root) return;
    if (!target) {
      root.style.setProperty("--pill-o", "0");
      return;
    }
    root.style.setProperty("--pill-x", `${target.offsetLeft}px`);
    root.style.setProperty("--pill-y", `${target.offsetTop}px`);
    root.style.setProperty("--pill-w", `${target.offsetWidth}px`);
    root.style.setProperty("--pill-h", `${target.offsetHeight}px`);
    root.style.setProperty("--pill-o", "1");
  }, []);

  useLayoutEffect(() => {
    moveTo();
    const onResize = () => moveTo();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [pathname, moveTo]);

  return (
    <>
    <header ref={header} className="topbar" data-menu-open={open || undefined}>
      <div className="topbar-start">
        <Link to="/" className="identity">
          <span className="diamond" aria-hidden="true">◆</span> <RollText>{profile.name}</RollText>
        </Link>
      </div>
      <nav ref={nav} aria-label="Primary" className="nav" onPointerLeave={() => moveTo()}>
        <span className="nav-pill" aria-hidden="true" />
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === "/"}
            onPointerEnter={(e) => moveTo(e.currentTarget)}
            onFocus={(e) => moveTo(e.currentTarget)}
            onBlur={() => moveTo()}
          >
            <RollText>{l.label}</RollText>
          </NavLink>
        ))}
      </nav>
      <div className="topbar-end">
        <Clock />
        <div className="topbar-actions">
          <ThemeToggle />
          <Button size="sm" href={`mailto:${profile.email}`}>Email me</Button>
          <IconButton
            ref={toggle}
            className="menu-toggle"
            spin={false}
            label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path className="menu-toggle-top" d="M2.5 5.5h11" />
              <path className="menu-toggle-bottom" d="M2.5 10.5h11" />
            </svg>
          </IconButton>
        </div>
      </div>
    </header>
    <div
      ref={menu}
      id="mobile-menu"
      className="mobile-menu"
      data-open={open || undefined}
      aria-hidden={!open}
      {...(open ? {} : { inert: "" })}
    >
      <nav aria-label="Menu">
        <ul className="mobile-menu-list">
          {links.map((l, i) => (
            <li key={l.to} style={{ "--i": i } as CSSProperties}>
              <ArrowLink
                size="lg"
                to={l.to}
                current={l.to === "/" ? pathname === "/" : pathname.startsWith(l.to)}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </ArrowLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    </>
  );
}
