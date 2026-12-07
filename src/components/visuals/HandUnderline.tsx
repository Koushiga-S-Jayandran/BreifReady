import { useEffect, useId, useRef, useState } from "react";

interface HandUnderlineProps {
  children: React.ReactNode;
}

/**
 * Calligraphic double-pass SVG underline with slight width variation.
 * Animates once via stroke-dashoffset over 600ms when scrolled into view.
 */
export function HandUnderline({ children }: HandUnderlineProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [drawn, setDrawn] = useState(false);
  const clipId = useId();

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
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={wrapRef} className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 180 18"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-0 h-3.5 w-full overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="180" height="18" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path
            ref={pathRef}
            d="M2 12.5C38 8.5 92 7.2 177 10.2"
            stroke="var(--emerald)"
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              strokeDasharray: 200,
              strokeDashoffset: drawn ? 0 : 200,
              transition: "stroke-dashoffset 300ms ease-out",
            }}
          />
          <path
            d="M8 14.5C56 12.2 118 11.4 172 13.6"
            stroke="var(--emerald)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
            style={{
              strokeDasharray: 200,
              strokeDashoffset: drawn ? 0 : 200,
              transition: "stroke-dashoffset 300ms ease-out 50ms",
            }}
          />
        </g>
      </svg>
    </span>
  );
}
