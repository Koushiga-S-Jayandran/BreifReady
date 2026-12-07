import { useEffect, useRef, useState, type ReactNode } from "react";

interface BrowserFrameProps {
  url?: string;
  tilt?: "none" | "left" | "right";
  taped?: boolean;
  stacked?: boolean;
  revealOnScroll?: boolean;
  ariaLabel: string;
  children: ReactNode;
  className?: string;
}

export function BrowserFrame({
  url = "briefready.app/tool/review",
  tilt = "none",
  taped = false,
  stacked = false,
  revealOnScroll = true,
  ariaLabel,
  children,
  className = "",
}: BrowserFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(!revealOnScroll);

  useEffect(() => {
    if (!revealOnScroll || revealed) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealOnScroll, revealed]);

  const tiltClass =
    tilt === "left"
      ? "frame-tilt-left"
      : tilt === "right"
        ? "frame-tilt-right"
        : "";

  const frameBody = (
    <div
      ref={frameRef}
      role="region"
      aria-label={ariaLabel}
      className={`proof-frame relative ${stacked ? "stacked-paper-front" : ""} ${tiltClass} ${
        revealOnScroll ? `frame-reveal ${revealed ? "frame-reveal-visible" : ""}` : ""
      } ${className}`}
    >
      {/* Optional corner tape on two top corners */}
      {taped ? (
        <>
          <span
            aria-hidden="true"
            className="proof-tape -top-2.5 left-5 hidden -rotate-6 lg:block"
          />
          <span
            aria-hidden="true"
            className="proof-tape -top-2.5 right-5 hidden rotate-6 lg:block"
          />
        </>
      ) : null}

      {/* Minimal browser chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-line)] bg-[var(--paper-2)] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)] opacity-75" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)] opacity-45" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)] opacity-25" />
        </div>

        <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3 py-0.5 text-[0.875rem] text-[var(--ink-muted)]">
          <span className="evidence text-[0.875rem]">{url}</span>
        </div>

        <span className="hidden w-8 sm:block" aria-hidden="true" />
      </div>

      {/* Inner viewport */}
      <div className="bg-[var(--paper)] text-[var(--ink)]">{children}</div>
    </div>
  );

  if (stacked) {
    return <div className="stacked-paper">{frameBody}</div>;
  }

  return frameBody;
}
