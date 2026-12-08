import { useEffect, useState, type RefObject } from "react";

type Options = { once?: boolean; rootMargin?: string; threshold?: number };

/**
 * Reports whether an element is on screen. With `once` (the default) it stays true after the
 * first time, which is what entrance animations want.
 */
export function useInView<T extends Element>(
  ref: RefObject<T>,
  { once = true, rootMargin = "0px 0px -10% 0px", threshold = 0 }: Options = {},
) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, once, rootMargin, threshold]);

  return inView;
}
