import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, FlipBook, Reveal, SectionHeader, pad } from "../design-system";
import { featured, moreWork, type CaseStudy } from "../content/caseStudies";
import { profile, workBook } from "../content/site";
import CoverArt, { hasCover } from "./figures/CoverArt";

const shortYear = (period: string) => {
  const y = period.match(/\d{4}/)?.[0];
  return y ? `'${y.slice(2)}` : "";
};

// The span of years the selected work covers, for the cover: "2021 to now".
const years = (() => {
  const all = featured.flatMap((c) => (c.period.match(/\d{4}/g) ?? []).map(Number));
  const from = Math.min(...all);
  const toNow = featured.some((c) => /now/i.test(c.period));
  const to = toNow ? "now" : String(Math.max(...all));
  return String(from) === to ? to : `${from} to ${to}`;
})();

// Page layout (see FlipBook): 0 epigraph | 1 contents, then a spread per study
// (fact sheet on the left, introduction and CTA on the right), then colophon | end page.
const studyPage = (i: number) => 2 + i * 2;
const STORAGE_KEY = "work-book-spread";

function Folio({ n }: { n: number }) {
  return <span className="book-folio" aria-hidden="true">{n + 1}</span>;
}

function Cover() {
  return (
    <span className="book-cover">
      <span className="book-cover-top">
        <span>{workBook.kicker}</span>
        <span>{years}</span>
      </span>
      <span className="book-cover-title">{workBook.title}</span>
      <span className="book-cover-foot">
        <span>
          {featured.length} case studies · {profile.name}
        </span>
        <span className="book-cover-open">
          {workBook.open} <span aria-hidden="true">→</span>
        </span>
      </span>
    </span>
  );
}

function Epigraph() {
  return (
    <div className="book-page book-epigraph">
      <p className="book-quote">“{workBook.epigraph}”</p>
      <p className="book-sign">{profile.name}</p>
      <Folio n={0} />
    </div>
  );
}

function Contents() {
  return (
    <div className="book-page book-contents">
      <h3 className="book-kicker">{workBook.contents}</h3>
      <ol className="book-toc">
        {featured.map((c, i) => (
          <li key={c.slug}>
            <Link to={`/work/${c.slug}`} className="book-toc-row">
              <span className="book-toc-index">{pad(i + 1)}</span>
              <span className="book-toc-name">
                {c.project}
                <span className="book-toc-company">{c.company}</span>
              </span>
              <span className="book-toc-page">{studyPage(i) + 1}</span>
            </Link>
          </li>
        ))}
      </ol>
      <Folio n={1} />
    </div>
  );
}

// Left page of a study's spread: the fact sheet. Only shown when the book has two pages open.
function Details({ study, index }: { study: CaseStudy; index: number }) {
  return (
    <div className="book-page book-details">
      <p className="book-head">
        <span>
          {workBook.caseStudy} {pad(index + 1)} / {pad(featured.length)}
        </span>
        <span>{study.period}</span>
      </p>
      <h3 className="book-name">
        {study.project}
        <span className="book-company">{study.company}</span>
      </h3>
      <dl className="book-facts">
        {study.facts.map((f) => (
          <div key={f.label} className="book-fact">
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <Folio n={studyPage(index)} />
    </div>
  );
}

// Right page of a study's spread: a brief introduction and the way in. It is also the page
// phones see on their own, so it carries everything needed to choose the study.
function Intro({ study, index }: { study: CaseStudy; index: number }) {
  return (
    <div className="book-page book-intro">
      <p className="book-head">
        <span>{study.project}</span>
        <span>{shortYear(study.period)}</span>
      </p>
      <div className="book-plate" aria-hidden="true">
        {hasCover(study.slug) ? (
          <CoverArt slug={study.slug} />
        ) : study.cover ? (
          <img src={study.cover} alt="" loading="lazy" decoding="async" draggable={false} />
        ) : (
          <span className="book-plate-type">
            <span className="book-plate-num">{pad(index + 1)}</span>
          </span>
        )}
      </div>
      <h3 className="book-title">{study.title}</h3>
      <p className="book-summary">{study.summary}</p>
      <Button to={`/work/${study.slug}`} size="sm" iconEnd="→" className="book-cta" aria-label={`${workBook.cta}: ${study.project}`}>
        {workBook.cta}
      </Button>
      <Folio n={studyPage(index) + 1} />
    </div>
  );
}

function Colophon({ n }: { n: number }) {
  return (
    <div className="book-page book-colophon">
      <p className="book-fin">Fin.</p>
      <p className="book-small">{workBook.colophon}</p>
      <Folio n={n} />
    </div>
  );
}

function End({ n }: { n: number }) {
  return (
    <div className="book-page book-end">
      <h3 className="book-end-title">{workBook.endTitle}</h3>
      <p className="book-small">{workBook.endBody}</p>
      <Button to="/contact" size="sm" iconEnd="→" className="book-cta">
        {workBook.endLink}
      </Button>
      <Folio n={n} />
    </div>
  );
}

const pages: ReactNode[] = [
  <Epigraph key="epigraph" />,
  <Contents key="contents" />,
  ...featured.flatMap((c, i) => [<Details key={`${c.slug}-d`} study={c} index={i} />, <Intro key={`${c.slug}-i`} study={c} index={i} />]),
  <Colophon key="colophon" n={studyPage(featured.length)} />,
  <End key="end" n={studyPage(featured.length) + 1} />,
];

const describe = (spread: number, last: number) => {
  if (spread === 0) return "Cover";
  if (spread === 1) return workBook.contents;
  if (spread === last) return "The end";
  return `${pad(spread - 1)} / ${pad(featured.length)}`;
};

const readSpread = () => {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
};

/** Selected case studies as a book: one spread per study. Returning from a study reopens the same spread. */
export function FeaturedWork() {
  const [spread, setSpread] = useState(readSpread);

  const change = (n: number) => {
    setSpread(n);
    try {
      sessionStorage.setItem(STORAGE_KEY, String(n));
    } catch {
      // Storage can be unavailable (private mode); the book still works.
    }
  };

  return (
    <Reveal>
      <FlipBook
        label={workBook.title}
        cover={<Cover />}
        pages={pages}
        spread={spread}
        onSpreadChange={change}
        describe={describe}
        scroll
        className="work-book"
      />
    </Reveal>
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
          {hasCover(c.slug) && (
            <span className="row-thumb" aria-hidden="true">
              <CoverArt slug={c.slug} />
            </span>
          )}
        </Reveal>
      ))}
    </ul>
  );
}

export function WorkHeading({ id, label, count }: { id: string; label: string; count: number }) {
  return <SectionHeader id={id} title={label} count={count} />;
}
