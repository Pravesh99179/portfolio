/*
 * Design system: the only place atomic UI is defined.
 * Pages and site components import from "src/design-system" (this file), never from a
 * component's own folder, so the public surface stays in one list.
 */

// Foundations: tokens first, then global utilities. main.tsx imports these before styles.css.
import "./foundations/tokens.css";
import "./foundations/utilities.css";

// Atoms
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from "./components/Button/Button";
export { IconButton } from "./components/IconButton/IconButton";
export { ArrowLink } from "./components/ArrowLink/ArrowLink";
export { Input, Textarea } from "./components/Field/Field";
export { Badge } from "./components/Badge/Badge";
export { Tag, TagList } from "./components/Tag/Tag";
export { CopyButton } from "./components/CopyButton/CopyButton";
export { SectionHeader } from "./components/SectionHeader/SectionHeader";

// Motion primitives
export { RollText } from "./components/RollText/RollText";
export { Reveal } from "./components/Reveal/Reveal";
export { SplitReveal } from "./components/SplitReveal/SplitReveal";
export { Marquee } from "./components/Marquee/Marquee";
export { CountUp } from "./components/CountUp/CountUp";
export { Magnetic } from "./components/Magnetic/Magnetic";
export { CursorFollower } from "./components/CursorFollower/CursorFollower";
export { FlipBook } from "./components/FlipBook/FlipBook";
export { ScrollProgress } from "./components/ScrollProgress/ScrollProgress";

// Hooks and helpers
export { useInView } from "./hooks/useInView";
export { useReducedMotion } from "./hooks/useReducedMotion";
export { useFinePointer } from "./hooks/useFinePointer";
export { cx, pad } from "./utils";
