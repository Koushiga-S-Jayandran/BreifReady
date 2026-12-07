import { useEffect, useRef, useState } from "react";

interface HandCircleProps {
  children: React.ReactNode;
}

/**
 * Hand-drawn oval pen ring around a phrase in the problem pull-quote.
 * Draws once via stroke-dashoffset over 600ms on scroll.
 */
export function HandCircle({ children }: HandCircleProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setDrawn(true);
      return;
    }

    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={wrapRef} className="relative inline-block px-2">
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 220 96"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)] overflow-visible"
      >
        <path
          d="M18 46C14 18 68 7 126 9C182 11 212 29 208 51C204 75 154 88 98 86C42 84 10 68 15 41C19 21 56 12 92 12"
          stroke="var(--unclear-pill-bg)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 560,
            strokeDashoffset: drawn ? 0 : 560,
            transition: "stroke-dashoffset 600ms ease-out",
          }}
        />
      </svg>
    </span>
  );
}
