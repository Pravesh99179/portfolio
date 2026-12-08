import { Badge, CopyButton } from "../design-system";
import { profile } from "../content/site";

export default function AsideRight() {
  return (
    <aside className="aside aside-right" aria-label="Profile">
      <div className="profile-top" data-photo={profile.photo ? "" : undefined}>
        <Badge tone="live" className="availability">{profile.availability}</Badge>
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
        <dl className="profile-facts">
          <dt className="visually-hidden">Role</dt>
          <dd>{profile.title}</dd>
          <dt className="visually-hidden">Company</dt>
          <dd>{profile.company}</dd>
          <dt className="visually-hidden">Location</dt>
          <dd>Based in {profile.location}</dd>
          <dt className="visually-hidden">Experience</dt>
          <dd className="muted">Designing since {profile.since}</dd>
        </dl>
      </div>
      <div className="profile-contact">
        <div className="profile-email-row">
          <a href={`mailto:${profile.email}`} className="profile-email">{profile.email}</a>
          <CopyButton value={profile.email} label="Copy" />
        </div>
        <p className="muted">
          © {new Date().getFullYear()} {profile.name}
          <span className="grid-hint"> · Press <kbd>G</kbd> for the grid</span>
        </p>
      </div>
    </aside>
  );
}
