interface ChatSceneProps {
  showArrow?: boolean;
  stacked?: boolean;
  showHeroAnnotations?: boolean;
  className?: string;
}

/**
 * Cream paper client message card with marker highlights, stacked pages option,
 * and Hero-only handwritten margin notes pointing at the client message.
 */
export function ChatScene({
  showArrow = true,
  stacked = false,
  showHeroAnnotations = false,
  className = "",
}: ChatSceneProps) {
  const card = (
    <div className={`editorial-card p-4 ${stacked ? "stacked-paper-front" : ""}`}>
      <div className="flex items-center justify-between border-b border-[var(--paper-line)] pb-2.5">
        <span className="card-kicker">
          Client chat
        </span>
        <span className="text-[0.875rem] text-[var(--ink-muted)]">Today</span>
      </div>

      <div className="mt-4 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-3.5">
        <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] p-3.5">
          <p className="evidence text-[0.9375rem] leading-[1.65] text-[var(--ink)]">
            Build a{" "}
            <span className="marker-highlight marker-unclear">modern</span>{" "}
            <span className="marker-highlight marker-neutral">website</span>{" "}
            <span className="marker-highlight marker-unclear">quickly</span>. Needs a{" "}
            <span className="marker-highlight marker-confirmed">contact form</span>.
          </p>
          <p className="mt-2 text-right text-[0.875rem] tabular-nums text-[var(--ink-muted)]">
            10:14 AM
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`relative ${className}`}
      role="region"
      aria-label="Example client message on phone"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="evidence text-[0.875rem] font-medium text-[var(--page-muted)]">
          Example
        </span>
      </div>

      {/* Hero-only handwritten margin notes pointing at the client message */}
      {showHeroAnnotations ? (
        <div
          aria-hidden="true"
          className="mb-3 hidden grid-cols-2 gap-x-3 gap-y-1 lg:grid"
        >
          <div className="flex items-end gap-1">
            <span className="hero-hand-note inline-block -rotate-2">
              What does &lsquo;modern&rsquo; mean?
            </span>
            <svg viewBox="0 0 28 22" fill="none" className="h-5 w-6 shrink-0 text-[var(--hand-on-page)]">
              <path d="M2 4C12 4 20 10 22 19" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              <path d="M18 16L22.5 20L25 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex items-end justify-end gap-1">
            <span className="hero-hand-note inline-block rotate-2">Budget?</span>
            <svg viewBox="0 0 24 20" fill="none" className="h-5 w-5 shrink-0 text-[var(--hand-on-page)]">
              <path d="M20 4C12 6 8 11 6 17" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              <path d="M3 13L5.5 18L10 15" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex items-end gap-1">
            <span className="hero-hand-note inline-block rotate-1">Deadline?</span>
            <svg viewBox="0 0 24 20" fill="none" className="h-5 w-5 shrink-0 text-[var(--hand-on-page)]">
              <path d="M2 5C10 6 15 11 17 17" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              <path d="M13 15L17.5 18L19.5 13" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex items-end justify-end gap-1">
            <span className="hero-hand-note inline-block -rotate-2">Features?</span>
            <svg viewBox="0 0 24 20" fill="none" className="h-5 w-5 shrink-0 text-[var(--hand-on-page)]">
              <path d="M18 4C12 6 9 11 8 17" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              <path d="M5 13L7.5 18L12 14.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      ) : null}

      {stacked ? <div className="stacked-paper">{card}</div> : card}

      {/* Curved arrow pointing right/down into the overlapping BrowserFrame */}
      {showArrow ? (
        <svg
          viewBox="0 0 120 56"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none ml-auto mt-3 hidden h-12 w-28 lg:block"
        >
          <path
            d="M8 10C38 6 72 16 106 42"
            stroke="var(--emerald)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M95 43L108 44L103 31"
            stroke="var(--emerald)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </div>
  );
}
