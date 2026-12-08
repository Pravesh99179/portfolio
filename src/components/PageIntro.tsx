import { useEffect, type ReactNode } from "react";
import { SplitReveal } from "../design-system";

export default function PageIntro({ title, lede, docTitle }: { title: string; lede?: ReactNode; docTitle: string }) {
  useEffect(() => {
    document.title = `${docTitle}, Pravesh Agrawal`;
  }, [docTitle]);

  return (
    <header className="page-intro">
      <h1 className="display">
        <SplitReveal text={title} stagger={60} />
      </h1>
      {lede && <p className="lede">{lede}</p>}
    </header>
  );
}
