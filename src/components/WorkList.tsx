import { Link } from "react-router-dom";
import { CursorFollower, Reveal, SectionHeader, pad } from "../design-system";
import { featured, moreWork, type CaseStudy } from "../content/caseStudies";

const shortYear = (period: string) => {
  const y = period.match(/\d{4}/)?.[0];
  return y ? `'${y.slice(2)}` : "";
};

function Cover({ study, index }: { study: CaseStudy; index: number }) {
  if (study.cover) {
    return (
      <span className="cover-frame">
        <img className="cover" src={study.cover} alt="" loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    <span className="cover cover-type" aria-hidden="true">
      <span className="cover-top">
        <span className="cover-company">{study.company}</span>
        <span className="cover-index">{pad(index + 1)}</span>
      </span>
      <span className="cover-title">{study.title}</span>
      <span className="cover-facts">{study.facts.map((f) => f.value).join("  ·  ")}</span>
    </span>
  );
}

export function FeaturedWork() {
  return (
    <CursorFollower label="View case study">
      <ul className="cards">
        {featured.map((c, i) => (
          <Reveal as="li" key={c.slug} index={i}>
            <Link to={`/work/${c.slug}`} className="card">
              <Cover study={c} index={i} />
              <span className="card-caption">
                <span>
                  <span className="card-name">{c.project}</span>
                  <span className="muted"> · {c.company}</span>
                </span>
                <span className="muted">{shortYear(c.period)}</span>
              </span>
              <span className="visually-hidden">{c.title}</span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </CursorFollower>
  );
}

export function MoreWork() {
  return (
    <ul className="rows">
      {moreWork.map((c, i) => (
        <Reveal as="li" key={c.slug} index={i} className="row">
          <span className="row-index" aria-hidden="true">{pad(i + 1)}</span>
          <span className="row-title">{c.title}</span>
          <span className="row-meta">{c.company} · {shortYear(c.period)}</span>
          <span className="row-summary">{c.summary}</span>
        </Reveal>
      ))}
    </ul>
  );
}

export function WorkHeading({ id, label, count }: { id: string; label: string; count: number }) {
  return <SectionHeader id={id} title={label} count={count} />;
}
