import { Suspense } from "react";
import { coverFigures } from "./index";

// The illustrated cover for a case study, or nothing when it has none.
export function hasCover(slug: string) {
  return slug in coverFigures;
}

export default function CoverArt({ slug }: { slug: string }) {
  const Figure = coverFigures[slug];
  return Figure ? (
    <Suspense fallback={null}>
      <Figure />
    </Suspense>
  ) : null;
}
