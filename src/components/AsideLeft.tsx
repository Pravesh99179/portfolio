import { ArrowLink } from "../design-system";
import { focus, profile } from "../content/site";

export default function AsideLeft() {
  return (
    <aside className="aside aside-left" aria-label="Introduction">
      <p className="hello">
        Hello<span className="wave" aria-hidden="true">!</span>
        <br />
        I'm {profile.firstName}.
      </p>
      <ul className="aside-links">
        {profile.links.map((l) => (
          <li key={l.href}>
            <ArrowLink href={l.href}>{l.label}</ArrowLink>
          </li>
        ))}
      </ul>
      <ul className="focus-list" aria-label="Focus areas">
        {focus.map((f) => (
          <li key={f}>
            <span className="focus-mark" aria-hidden="true">◆</span>
            <span className="focus-text">{f}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
