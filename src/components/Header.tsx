import { useCallback, useLayoutEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Button, RollText } from "../design-system";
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
    <header className="topbar">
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
        </div>
      </div>
    </header>
  );
}
