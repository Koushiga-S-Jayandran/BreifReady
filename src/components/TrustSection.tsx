import {
  AlertTriangle,
  Check,
  Hand,
  Lock,
  PencilLine,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "./StatusBadge";

function WavyUnderline({
  children,
  drawn,
}: {
  children: React.ReactNode;
  drawn: boolean;
}) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 120 14"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full overflow-visible"
      >
        <path
          d="M2 8.5C18 4.2 32 12 48 7.5C64 3 82 11.5 98 7C106 4.8 113 6.2 118 8"
          stroke="#e0a43a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 150,
            strokeDashoffset: drawn ? 0 : 150,
            transition: "stroke-dashoffset 550ms cubic-bezier(0.16, 1, 0.3, 1) 180ms",
          }}
        />
      </svg>
    </span>
  );
}

function CoralCircle({
  children,
  drawn,
}: {
  children: React.ReactNode;
  drawn: boolean;
}) {
  return (
    <span className="relative inline-block px-1.5">
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 100 46"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)] overflow-visible"
      >
        <path
          d="M11 24C8 10 34 4 56 5C79 6 95 14 93 25C91 36 69 42 44 41C19 40 5 33 8 19C10 11 26 7 42 7"
          stroke="#e8705c"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 280,
            strokeDashoffset: drawn ? 0 : 280,
            transition: "stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1) 240ms",
          }}
        />
      </svg>
    </span>
  );
}

function HandArrow({
  drawn,
  color = "currentColor",
  delayMs = 0,
  className = "h-4 w-9",
}: {
  drawn: boolean;
  color?: string;
  delayMs?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 44 16"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${className}`}
      style={{ color }}
    >
      <path
        d="M2 10C14 4.5 27 4.8 40 8.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        style={{
          strokeDasharray: 52,
          strokeDashoffset: drawn ? 0 : 52,
          transition: `stroke-dashoffset 420ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
        }}
      />
      <path
        d="M34 4L41.5 8.8L34.5 13"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 24,
          strokeDashoffset: drawn ? 0 : 24,
          transition: `stroke-dashoffset 240ms ease-out ${delayMs + 220}ms`,
        }}
      />
    </svg>
  );
}

export function TrustSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (revealed) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    const el = sectionRef.current;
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
      { threshold: 0.03 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  const hlProps = (
    variant: "yellow" | "green" | "amber" | "blue" | "coral",
    stepIndex: number
  ) => ({
    className: `hl hl-${variant} ${revealed ? "hl-drawn" : ""}`,
    style: { transitionDelay: `${stepIndex * 90}ms` },
  });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="section-proof-title"
      className={`border-t border-[var(--page-line)] py-24 lg:py-32 frame-reveal ${
        revealed ? "frame-reveal-visible" : ""
      }`}
    >
      <div className="space-y-8">
        {/* 1. Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="evidence text-[0.875rem] font-semibold text-[var(--page-muted)]"
                  aria-hidden="true"
                >
                  04
                </span>
                <span aria-hidden="true" className="text-[var(--page-line)]">
                  /
                </span>
                <span className="text-[0.8125rem] font-semibold tracking-[0.14em] uppercase text-[var(--page-link)]">
                  Trust
                </span>
              </div>

              <h2
                id="section-proof-title"
                className="text-[2rem] leading-[1.14] text-[var(--page-fg)] md:text-[2.625rem]"
              >
                Trust and verification
              </h2>
            </div>

            <div
              aria-hidden="true"
              className="flex items-center gap-2 pb-1"
            >
              <svg
                viewBox="0 0 34 22"
                fill="none"
                className="h-5 w-8 shrink-0 text-[var(--hand-on-page)]"
              >
                <path
                  d="M32 6C20 4 11 9 5 18"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 44,
                    strokeDashoffset: revealed ? 0 : 44,
                    transition: "stroke-dashoffset 450ms ease-out 150ms",
                  }}
                />
                <path
                  d="M3.5 12L4.8 18.8L11.2 16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: 22,
                    strokeDashoffset: revealed ? 0 : 22,
                    transition: "stroke-dashoffset 220ms ease-out 380ms",
                  }}
                />
              </svg>
              <span className="hero-hand-note inline-block -rotate-1 text-[1.375rem]">
                no guessing
              </span>
            </div>
          </div>

          {/* Subtext callout strip on cream paper so dark ink + highlights stay high-contrast in both dark and light themes */}
          <div className="editorial-card px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--confirmed-pill-bg)] bg-[#b9e2c3] text-[#1F7A55]">
                <Check
                  role="img"
                  aria-label="Verification rule check icon"
                  className="h-4 w-4"
                  strokeWidth={2.25}
                />
              </span>
              <p className="text-[1.125rem] leading-[1.7] text-[var(--ink)]">
                BriefReady{" "}
                <mark {...hlProps("yellow", 0)}>never fills in</mark> what the{" "}
                <WavyUnderline drawn={revealed}>client</WavyUnderline> did not
                say. Every confirmed fact requires{" "}
                <mark {...hlProps("green", 1)}>client words</mark>.
              </p>
            </div>
          </div>
        </header>

        {/* 2. Two-column card layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
          {/* Card 1: Quote verification */}
          <article className="editorial-card relative flex flex-col justify-between p-6 sm:p-7 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-line)] pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1F7A55] bg-[#b9e2c3] text-[#1F7A55]">
                    <ShieldCheck
                      role="img"
                      aria-label="Quote verification icon"
                      className="h-6 w-6"
                      strokeWidth={1.8}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans text-[1.25rem] font-bold leading-[1.3] tracking-normal text-[var(--ink)]">
                      Quote verification
                    </h3>
                    {/* Small tick doodle next to card title */}
                    <svg
                      viewBox="0 0 22 18"
                      fill="none"
                      aria-hidden="true"
                      className="h-4 w-5 shrink-0 text-[#1F7A55]"
                    >
                      <path
                        d="M2 10L7.5 15L19.5 3"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                          strokeDasharray: 32,
                          strokeDashoffset: revealed ? 0 : 32,
                          transition: "stroke-dashoffset 380ms ease-out 200ms",
                        }}
                      />
                    </svg>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="hero-hand-note inline-block rotate-1 text-[1.25rem] text-[var(--ink-muted)] sm:pr-4"
                >
                  exact match only
                </span>
              </div>

              <div className="relative">
                {/* Curved hand-drawn arrow from Quote verification title pointing down to Card 1 mini example */}
                <svg
                  viewBox="0 0 44 220"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -top-7 right-0 hidden h-[calc(100%+52px)] w-9 text-[#1F7A55] sm:block"
                >
                  <path
                    d="M12 6C36 40 38 158 14 206"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    style={{
                      strokeDasharray: 260,
                      strokeDashoffset: revealed ? 0 : 260,
                      transition: "stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1) 260ms",
                    }}
                  />
                  <path
                    d="M9 196L13.5 208.5L23.5 200"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: 34,
                      strokeDashoffset: revealed ? 0 : 34,
                      transition: "stroke-dashoffset 250ms ease-out 700ms",
                    }}
                  />
                </svg>

                <ul className="space-y-4 sm:pr-10">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#b9e2c3] text-[#1F7A55]">
                    <Check
                      role="img"
                      aria-label="Verbatim words check icon"
                      className="h-4 w-4"
                      strokeWidth={2.25}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.65] text-[var(--ink)]">
                    Every confirmed item must match{" "}
                    <mark {...hlProps("green", 2)}>verbatim words</mark> inside
                    the client message.
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f3c36b] text-[#2A1D00]">
                    <AlertTriangle
                      role="img"
                      aria-label="Unclear warning icon"
                      className="h-4 w-4"
                      strokeWidth={2}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.65] text-[var(--ink)]">
                    If a quote cannot be matched in the normalized request text,
                    it is{" "}
                    <mark {...hlProps("amber", 3)}>downgraded to Unclear</mark>
                    .
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--paper-line)] bg-[#c5d3dc] text-[#1E1C18]">
                    <PencilLine
                      role="img"
                      aria-label="Edited by you pencil icon"
                      className="h-4 w-4"
                      strokeWidth={1.85}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.65] text-[var(--ink)]">
                    If you supply a value yourself, the item stays marked{" "}
                    <mark {...hlProps("blue", 4)}>Edited by you</mark> and{" "}
                    <mark {...hlProps("coral", 5)}>never pretends</mark> the
                    client wrote it.
                  </span>
                </li>
              </ul>
              </div>
            </div>

            {/* Mini visual example inside Card 1 */}
            <div
              aria-label="Quote matching example"
              className="mt-6 space-y-2.5 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4"
            >
              <span className="card-kicker block">Example check</span>

              {/* Row 1: "contact form" -> matched -> Confirmed */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-2.5">
                <span className="evidence rounded-[6px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-2.5 py-1 text-[0.875rem] text-[var(--ink)]">
                  &ldquo;contact form&rdquo;
                </span>

                <div className="flex items-center gap-1.5">
                  <HandArrow
                    drawn={revealed}
                    color="#1F7A55"
                    delayMs={240}
                    className="h-4 w-8"
                  />
                  <span className="hero-hand-note text-[1.125rem] text-[var(--ink)]">
                    matched
                  </span>
                </div>

                <StatusBadge status="confirmed" />
              </div>

              {/* Row 2: paraphrased phrase -> no match -> Unclear */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-2.5">
                <span className="evidence rounded-[6px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-2.5 py-1 text-[0.875rem] text-[var(--ink)]">
                  &ldquo;Includes 8 custom pages&rdquo;
                </span>

                <div className="flex items-center gap-1.5">
                  <HandArrow
                    drawn={revealed}
                    color="#b87600"
                    delayMs={340}
                    className="h-4 w-8"
                  />
                  <span className="hero-hand-note text-[1.125rem] text-[var(--ink)]">
                    no match
                  </span>
                </div>

                <StatusBadge status="unclear" />
              </div>
            </div>
          </article>

          {/* Card 2: Local storage and human sign-off */}
          <article className="editorial-card flex flex-col justify-between p-6 sm:p-7 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-line)] pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#e0a43a] bg-[#f6d98a] text-[#2A1D00]">
                    <Lock
                      role="img"
                      aria-label="Local storage and human sign-off icon"
                      className="h-6 w-6"
                      strokeWidth={1.8}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans text-[1.25rem] font-bold leading-[1.3] tracking-normal text-[var(--ink)]">
                      Local storage and human sign-off
                    </h3>
                    {/* Small sparkle doodle next to card title */}
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#e0a43a]"
                    >
                      <path
                        d="M10 2V6.5M10 13.5V18M2 10H6.5M13.5 10H18M4.5 4.5L7 7M13 13L15.5 15.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        style={{
                          strokeDasharray: 40,
                          strokeDashoffset: revealed ? 0 : 40,
                          transition: "stroke-dashoffset 420ms ease-out 220ms",
                        }}
                      />
                    </svg>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="hero-hand-note inline-block -rotate-1 text-[1.25rem] text-[var(--ink-muted)]"
                >
                  you stay in control
                </span>
              </div>

              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--paper-line)] bg-[#c5d3dc] text-[#1E1C18]">
                    <Lock
                      role="img"
                      aria-label="Browser storage lock icon"
                      className="h-4 w-4"
                      strokeWidth={1.85}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.65] text-[var(--ink)]">
                    Drafts stay inside your browser under{" "}
                    <mark {...hlProps("blue", 6)} className={`hl hl-blue evidence ${revealed ? "hl-drawn" : ""}`}>
                      localStorage
                    </mark>{" "}
                    so{" "}
                    <mark {...hlProps("green", 7)}>
                      nothing leaves your device
                    </mark>
                    .
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4b3a6] text-[#3A0F08]">
                    <Hand
                      role="img"
                      aria-label="Human control hand icon"
                      className="h-4 w-4"
                      strokeWidth={1.85}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.75] text-[var(--ink)]">
                    Nothing is{" "}
                    <mark {...hlProps("coral", 8)}>
                      <CoralCircle drawn={revealed}>ever</CoralCircle> sent
                      automatically
                    </mark>{" "}
                    to a client.
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f6d98a] text-[#2A1D00]">
                    <Check
                      role="img"
                      aria-label="Approval check icon"
                      className="h-4 w-4"
                      strokeWidth={2.25}
                    />
                  </span>
                  <span className="text-[1rem] leading-[1.65] text-[var(--ink)]">
                    <mark {...hlProps("yellow", 9)}>You confirm</mark> before
                    copying any brief or question list.
                  </span>
                </li>
              </ul>
            </div>

            {/* 3-step doodle strip at bottom of Card 2 */}
            <div
              aria-label="Draft, review, and copy sign-off steps"
              className="mt-6 space-y-2.5 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4"
            >
              <span className="card-kicker block">Your sign-off flow</span>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
                <span className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--ink)]">
                  Draft
                </span>

                <HandArrow
                  drawn={revealed}
                  color="#b87600"
                  delayMs={240}
                  className="h-4 w-9"
                />

                <span className="rounded-[8px] border border-[#e0a43a] bg-[var(--paper)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--ink)]">
                  You review
                </span>

                <HandArrow
                  drawn={revealed}
                  color="#1F7A55"
                  delayMs={360}
                  className="h-4 w-9"
                />

                <span className="rounded-[8px] border border-[#1F7A55] bg-[var(--paper)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[#1F7A55]">
                  You copy
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
