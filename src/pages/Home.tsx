import { useEffect } from "react";
import Contact from "../components/Contact";
import { FeaturedWork, MoreWork, WorkHeading } from "../components/WorkList";
import { featured, moreWork } from "../content/caseStudies";
import { experience, focus, principles, profile, skills } from "../content/site";
import { ArrowLink, CountUp, Marquee, Reveal, SectionHeader, SplitReveal, pad } from "../design-system";

const lead = "A product designer who redesigns the workflow first.";
const detail =
  "I took Aftershoot Galleries from 0→1 as sole designer and de facto PM, turning photo delivery into a way for photographers to get paid.";

// Every number here is derived from the content files, so it stays true as they change.
const stats = [
  { value: new Date().getFullYear() - Number(profile.since), label: "Years designing" },
  { value: new Set(experience.map((r) => r.company)).size, label: "Companies" },
  { value: featured.length, label: "Case studies" },
];

const tickerItems = [...new Set([...focus, ...skills])];

export default function Home() {
  useEffect(() => {
    document.title = `${profile.name}, Product Designer`;
  }, []);

  return (
    <>
      <h1 className="statement">
        <SplitReveal text={lead} />{" "}
        <SplitReveal className="muted" text={detail} offset={lead.split(" ").length} stagger={18} />
      </h1>

      <Reveal as="dl" className="stats" delay={500}>
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <dt>{s.label}</dt>
            <dd><CountUp value={s.value} /></dd>
          </div>
        ))}
      </Reveal>

      <Marquee className="ticker" items={tickerItems} aria-label="Skills" duration={45} />

      <section className="block" aria-labelledby="work-title">
        <WorkHeading id="work-title" label="Selected work" count={featured.length} />
        <FeaturedWork />
      </section>

      <section className="block" aria-labelledby="more-title">
        <WorkHeading id="more-title" label="More work" count={moreWork.length} />
        <MoreWork />
      </section>

      <section className="block" aria-labelledby="how-title">
        <SectionHeader id="how-title" title="How I work" action={<ArrowLink to="/about" tone="muted">About me</ArrowLink>} />
        <ol className="principles">
          {principles.map((p, i) => (
            <Reveal as="li" key={p.title} index={i}>
              <span className="principle-index" aria-hidden="true">{pad(i + 1)}</span>
              <div className="principle-body">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <p className="principle-proof">{p.proof}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <Contact />
    </>
  );
}
