import { experience, type Role } from "../content/site";
import Timeline from "./Timeline";

// Timeline view: drop side roles and fold consecutive roles at one company into a single bar
const hidden = new Set(["Technotix BU"]);
const rows = experience
  .filter((r) => !hidden.has(r.company))
  .reduce<Role[]>((acc, r) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.company === r.company) {
      const titles = [r.title, prev.title];
      const [base] = titles.map((t) => t.replace(/\s+\d+$/, ""));
      const sameTrack = titles.every((t) => t.replace(/\s+\d+$/, "") === base);
      acc[acc.length - 1] = {
        ...prev,
        title: sameTrack ? `${base} ${r.title.slice(base.length).trim()} → ${prev.title.slice(base.length).trim()}` : `${r.title} → ${prev.title}`,
        start: r.start,
      };
    } else acc.push(r);
    return acc;
  }, [])
  .map((r) => ({ label: r.company, sublabel: r.title, start: r.start, end: r.end, primary: r.primary }));

export default function CareerTimeline() {
  return (
    <Timeline
      rows={rows}
      caption="Every role on one time scale, from 2021 to today. Bar length is time in role; Aftershoot is shown darker."
    />
  );
}
