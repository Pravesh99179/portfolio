import type { ReactNode } from "react";
import PageIntro from "../components/PageIntro";
import {
  ArrowLink,
  Badge,
  Button,
  CopyButton,
  CountUp,
  CursorFollower,
  FlipBook,
  IconButton,
  Input,
  Magnetic,
  Marquee,
  Reveal,
  RollText,
  SectionHeader,
  SplitReveal,
  Tag,
  TagList,
  Textarea,
} from "../design-system";

/*
 * Living reference for the design system at /system (not linked in the nav).
 * Every component in src/design-system/index.ts should appear here.
 */

const colors = ["--bg", "--bg-2", "--text", "--text-2", "--border", "--border-strong", "--bar-muted", "--focus", "--contrast-bg"];
const spaces = ["--space-1", "--space-2", "--space-3", "--space-4", "--space-6", "--space-8", "--space-12", "--space-16", "--space-24"];
const motion = ["--dur-fast", "--dur", "--dur-slow", "--dur-reveal", "--stagger", "--ease-out", "--ease-in-out", "--ease-spring"];

function Specimen({ name, children, note }: { name: string; children: ReactNode; note?: string }) {
  return (
    <Reveal className="specimen">
      <div className="specimen-head">
        <code>{name}</code>
        {note && <span className="meta">{note}</span>}
      </div>
      <div className="specimen-stage">{children}</div>
    </Reveal>
  );
}

export default function SystemPage() {
  return (
    <>
      <PageIntro
        docTitle="Design system"
        title="Design system"
        lede="Tokens and components that build this site. Source of truth: src/design-system."
      />

      <section className="block" aria-labelledby="tokens-title">
        <SectionHeader id="tokens-title" title="Tokens" />
        <ul className="swatches">
          {colors.map((c) => (
            <li key={c}>
              <span className="swatch" style={{ background: `var(${c})` }} />
              <code>{c}</code>
            </li>
          ))}
        </ul>
        <ul className="space-scale">
          {spaces.map((s) => (
            <li key={s}>
              <span className="space-bar" style={{ width: `var(${s})` }} />
              <code>{s}</code>
            </li>
          ))}
        </ul>
        <ul className="motion-tokens">
          {motion.map((m) => <li key={m}><code>{m}</code></li>)}
        </ul>
      </section>

      <section className="block" aria-labelledby="atoms-title">
        <SectionHeader id="atoms-title" title="Atoms" />
        <Specimen name="Button" note="primary · secondary · ghost, sm · md · lg">
          <Button>Primary</Button>
          <Button variant="secondary" iconEnd="→">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg" iconEnd="→">Large</Button>
        </Specimen>
        <Specimen name="IconButton" note="spin · still · link (href)">
          <IconButton label="Still" spin={false}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M2.5 5.5h11M2.5 10.5h11" />
            </svg>
          </IconButton>
          <IconButton label="Example">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </IconButton>
          <IconButton href="mailto:hello@example.com" label="Link" spin={false}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" />
              <path d="m2.5 4.5 5.5 4 5.5-4" />
            </svg>
          </IconButton>
        </Specimen>
        <Specimen name="ArrowLink" note="internal · external · back · muted">
          <ArrowLink to="/work">Internal</ArrowLink>
          <ArrowLink href="https://example.com">External</ArrowLink>
          <ArrowLink to="/" back tone="muted">Back</ArrowLink>
        </Specimen>
        <Specimen name="ArrowLink size=lg" note="full-width menu row · current">
          <div className="specimen-col">
            <ArrowLink size="lg" to="/system" current>Current</ArrowLink>
            <ArrowLink size="lg" to="/work">Work</ArrowLink>
          </div>
        </Specimen>
        <Specimen name="Input · Textarea">
          <div className="specimen-col">
            <Input label="Name" placeholder="Alex" />
            <Textarea label="Message" rows={3} hint="Helper text sits under the field." />
          </div>
        </Specimen>
        <Specimen name="Badge" note="neutral · live">
          <Badge>Neutral</Badge>
          <Badge tone="live">Available</Badge>
        </Specimen>
        <Specimen name="Tag · TagList">
          <Tag>Single tag</Tag>
          <TagList items={["Figma", "React", "Research"]} />
        </Specimen>
        <Specimen name="CopyButton">
          <CopyButton value="hello@example.com" label="Copy example" />
        </Specimen>
      </section>

      <section className="block" aria-labelledby="motion-title">
        <SectionHeader id="motion-title" title="Motion primitives" />
        <Specimen name="RollText" note="hover the link">
          <a href="#motion-title" className="specimen-link"><RollText>Hover to roll</RollText></a>
        </Specimen>
        <Specimen name="SplitReveal">
          <p className="specimen-big"><SplitReveal text="Words rise in one by one." /></p>
        </Specimen>
        <Specimen name="CountUp">
          <p className="specimen-big"><CountUp value={128} suffix="+" /></p>
        </Specimen>
        <Specimen name="Marquee">
          <Marquee items={["Loop", "Ticker", "Marquee", "Pause on hover"]} duration={18} />
        </Specimen>
        <Specimen name="Magnetic" note="move the pointer near the circle">
          <Magnetic strength={0.4}><span className="specimen-dot" /></Magnetic>
        </Specimen>
        <Specimen name="CursorFollower" note="hover the box">
          <CursorFollower label="Follows you">
            <div className="specimen-area" />
          </CursorFollower>
        </Specimen>
        <Specimen name="FlipBook" note="drag, click an edge, or use the arrows">
          <FlipBook
            label="Specimen book"
            cover={<span className="specimen-page">Cover</span>}
            pages={["Inside cover", "Page 1", "Page 2", "Page 3", "Page 4", "Back page"].map((t) => (
              <div key={t} className="specimen-page">{t}</div>
            ))}
          />
        </Specimen>
        <Specimen name="FlipBook scroll" note="scroll the page: the book pins and turns; the arrows still work">
          <FlipBook
            label="Specimen scroll book"
            scroll
            className="specimen-book"
            cover={<span className="specimen-page">Cover</span>}
            pages={["Inside cover", "Page 1", "Page 2", "Page 3", "Page 4", "Back page"].map((t) => (
              <div key={t} className="specimen-page">{t}</div>
            ))}
          />
        </Specimen>
        <Specimen name="Reveal" note="this whole block uses it" >
          <span className="meta">Fades and lifts in on first view.</span>
        </Specimen>
      </section>
    </>
  );
}
