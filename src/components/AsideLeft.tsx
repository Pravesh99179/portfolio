import type { ReactNode } from "react";
import { IconButton } from "../design-system";
import { focus, profile } from "../content/site";

const svg = (paths: ReactNode) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths}
  </svg>
);

/** Icons for profile.links, keyed by label. A link without one here is skipped. */
const linkIcons: Record<string, ReactNode> = {
  LinkedIn: svg(
    <>
      <path d="M4 7v5" />
      <circle cx="4" cy="4.25" r="0.4" fill="currentColor" />
      <path d="M7.5 12V7M7.5 9.4c0-1.5.9-2.4 2.2-2.4S12 7.9 12 9.4V12" />
    </>,
  ),
  Behance: svg(
    <>
      <path d="M2.5 4v8h3a2.2 2.2 0 0 0 0-4.4h-3M2.5 4h2.6a1.8 1.8 0 0 1 0 3.6" />
      <path d="M9.4 9.7h4.4a2.2 2.2 0 1 0-.7 1.7M10 5.6h3.2" />
    </>,
  ),
};

const mailIcon = svg(
  <>
    <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" />
    <path d="m2.5 4.5 5.5 4 5.5-4" />
  </>,
);

export default function AsideLeft() {
  return (
    <aside className="aside aside-left" aria-label="Profile">
      {profile.photo && (
        <div className="portrait-frame">
          {profile.photoDark ? (
            <>
              {/* Only the one matching the theme is displayed; the other is display: none. */}
              <img className="portrait" data-theme-art="light" src={profile.photo} alt={`Portrait of ${profile.name}`} />
              <img className="portrait" data-theme-art="dark" src={profile.photoDark} alt={`Portrait of ${profile.name}`} />
            </>
          ) : (
            <img className="portrait" src={profile.photo} alt={`Portrait of ${profile.name}`} />
          )}
        </div>
      )}
      <p className="hello">
        Hello<span className="wave" aria-hidden="true">!</span>
        <br />
        I'm {profile.firstName}.
      </p>
      <ul className="aside-links" aria-label="Links">
        {profile.links
          .filter((l) => linkIcons[l.label])
          .map((l) => (
            <li key={l.href}>
              <IconButton href={l.href} label={l.label} spin={false}>
                {linkIcons[l.label]}
              </IconButton>
            </li>
          ))}
        <li>
          <IconButton href={`mailto:${profile.email}`} label={`Email ${profile.email}`} spin={false}>
            {mailIcon}
          </IconButton>
        </li>
      </ul>
      <ul className="focus-list" aria-label="Focus areas">
        {focus.map((f) => (
          <li key={f}>
            <span className="focus-mark" aria-hidden="true">◆</span>
            <span className="focus-text">{f}</span>
          </li>
        ))}
      </ul>
      <div className="profile-contact">
        <p className="muted">
          © {new Date().getFullYear()} {profile.name}
          <span className="grid-hint"> · Press <kbd>G</kbd> for the grid</span>
        </p>
      </div>
    </aside>
  );
}
