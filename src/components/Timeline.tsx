import { useRef, type CSSProperties } from "react";
import { useInView } from "../design-system";

export type TimelineRow = {
  label: string;
  sublabel?: string;
  start: string; // YYYY-MM
  end: string | null; // null means present
  primary?: boolean;
};

const toMonths = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};
const now = new Date();
const nowMonths = now.getFullYear() * 12 + now.getMonth();
const endOf = (r: TimelineRow) => (r.end ? toMonths(r.end) : nowMonths);

const duration = (r: TimelineRow) => {
  const months = endOf(r) - toMonths(r.start) + 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
};

const label = (ym: string | null) =>
  ym ? new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Present";

// Gantt-style timeline: every row shares one time scale, from the earliest start to today.
export default function Timeline({ rows, caption }: { rows: TimelineRow[]; caption?: string }) {
  const start = Math.min(...rows.map((r) => toMonths(r.start)));
  const span = nowMonths + 1 - start;
  const firstYear = Math.ceil(start / 12);
  const lastYear = Math.floor(nowMonths / 12);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const pct = (m: number) => `${((m - start) / span) * 100}%`;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);

  return (
    <figure ref={ref} className="timeline" data-in={inView || undefined}>
      <div className="timeline-row timeline-axis" aria-hidden="true">
        <span />
        <span className="timeline-plot">
          {years.map((y) => (
            <span key={y} className="timeline-tick" style={{ left: pct(y * 12) }}>{y}</span>
          ))}
        </span>
        <span />
      </div>
      <ol className="timeline-list">
        {rows.map((r, i) => (
          <li
            key={r.label + r.start}
            className="timeline-row"
            data-primary={r.primary || undefined}
            style={{ "--i": i } as CSSProperties}
          >
            <span className="timeline-label">
              <span className="timeline-company">{r.label}</span>
              {r.sublabel && <span className="timeline-title">{r.sublabel}</span>}
            </span>
            <span className="timeline-plot" aria-hidden="true">
              {years.map((y) => (
                <span key={y} className="timeline-grid" style={{ left: pct(y * 12) }} />
              ))}
              <span
                className="timeline-bar"
                style={{ left: pct(toMonths(r.start)), width: `${((endOf(r) + 1 - toMonths(r.start)) / span) * 100}%` }}
              />
            </span>
            <span className="timeline-value">
              <span>{duration(r)}</span>
              <span className="timeline-dates">{label(r.start)} to {label(r.end)}</span>
            </span>
          </li>
        ))}
      </ol>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
