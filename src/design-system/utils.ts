/** Joins class names, skipping falsy values. */
export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Two-digit index label: 1 → "01". Used by numbered lists across the site. */
export const pad = (n: number) => String(n).padStart(2, "0");
