import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { StatusBadge } from "../StatusBadge";
import { BrowserFrame } from "./BrowserFrame";
import { ConnectorLines, type ConnectorPair } from "./ConnectorLines";
import { QuoteLineIcon } from "./StudioIcons";
import { VERIFIED_DEMO_ITEMS } from "./sampleVisualData";

interface ReviewShotProps {
  interactiveLoop?: boolean;
  showCallouts?: boolean;
  stacked?: boolean;
  showConnectors?: boolean;
  showMissingNote?: boolean;
  tilt?: "none" | "left" | "right";
  taped?: boolean;
  revealOnScroll?: boolean;
  className?: string;
}

const TOTAL_TICKS = 20;
const TICK_INTERVAL_MS = 250;

export function ReviewShot({
  interactiveLoop = false,
  showCallouts = true,
  stacked = false,
  showConnectors = false,
  showMissingNote = false,
  tilt = "right",
  taped = false,
  revealOnScroll = true,
  className = "",
}: ReviewShotProps) {
  const cardWrapRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState<boolean>(() => {
    if (!interactiveLoop) return true;
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  });

  const [tick, setTick] = useState<number>(() => {
    if (!interactiveLoop) return 19;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return 19;
    }
    return 3;
  });

  useEffect(() => {
    if (!interactiveLoop || paused) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev + 1) % TOTAL_TICKS);
    }, TICK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [interactiveLoop, paused]);

  const contactItem = VERIFIED_DEMO_ITEMS.find((i) => i.id === "feature-contact-form")!;
  const modernItem = VERIFIED_DEMO_ITEMS.find((i) => i.id === "decision-design-direction")!;
  const pagesItem = VERIFIED_DEMO_ITEMS.find((i) => i.id === "decision-pages-screens")!;

  const drawUnderlines = !interactiveLoop || paused || tick >= 1;
  const showCard1 = !interactiveLoop || paused || tick >= 4;
  const showCard2 = !interactiveLoop || paused || tick >= 10;
  const showCard3 = !interactiveLoop || paused || tick >= 16;

  const connectorPairs = useMemo<ConnectorPair[]>(() => {
    if (!showConnectors) return [];
    const list: ConnectorPair[] = [];
    if (showCard1) {
      list.push({
        id: "hero-confirmed",
        color: "#3FBF8F",
        glowColor: "rgba(63, 191, 143, 0.5)",
        fromSelector: '[data-hero-phrase="contact-form"]',
        toSelector: '[data-hero-row="confirmed"]',
        mode: "vertical-card",
      });
    }
    if (showCard2) {
      list.push({
        id: "hero-unclear",
        color: "#F2B544",
        glowColor: "rgba(242, 181, 68, 0.5)",
        fromSelector: '[data-hero-phrase="modern"]',
        toSelector: '[data-hero-row="unclear"]',
        mode: "vertical-card",
      });
    }
    return list;
  }, [showConnectors, showCard1, showCard2]);

  return (
    <div className={`relative ${className}`}>
      <div ref={cardWrapRef} className="relative">
        <BrowserFrame
          url="briefready.app/tool/review"
          tilt={tilt}
          taped={taped}
          stacked={stacked}
          revealOnScroll={revealOnScroll}
          ariaLabel="Review tool demonstration showing verified quotes and flagged items"
        >
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-line)] pb-3">
              <span className="card-kicker">
                Review output
              </span>
              {interactiveLoop ? (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  className="btn-inline min-h-[2.75rem]"
                >
                  {paused ? (
                    <>
                      <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>

            <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4">
              <p className="evidence text-[0.9375rem] leading-[1.7] text-[var(--ink)]">
                Build a{" "}
                <span
                  data-hero-phrase="modern"
                  className={`transition-colors duration-100 ${
                    drawUnderlines ? "marker-highlight marker-unclear" : ""
                  }`}
                >
                  modern
                </span>{" "}
                <span
                  className={`transition-colors duration-100 ${
                    drawUnderlines ? "marker-highlight marker-neutral" : ""
                  }`}
                >
                  website
                </span>{" "}
                <span
                  className={`transition-colors duration-100 ${
                    drawUnderlines ? "marker-highlight marker-unclear" : ""
                  }`}
                >
                  quickly
                </span>
                . Needs a{" "}
                <span
                  data-hero-phrase="contact-form"
                  className={`transition-colors duration-100 ${
                    drawUnderlines ? "marker-highlight marker-confirmed" : ""
                  }`}
                >
                  contact form
                </span>
                .
              </p>
            </div>

            <div className="space-y-2.5">
              <div
                data-hero-row="confirmed"
                className={`rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 transition-all duration-100 ${
                  showCard1 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={contactItem.status} />
                    <span className="text-[1.0625rem] font-semibold text-[var(--ink)]">
                      {contactItem.label}
                    </span>
                  </div>
                  {contactItem.quoteVerified ? (
                    <span className="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[var(--confirmed-pill-bg)]">
                      <QuoteLineIcon className="h-4 w-4 shrink-0" />
                      <span>Quote verified</span>
                    </span>
                  ) : null}
                </div>
                <p className="evidence mt-1.5 text-[0.875rem] text-[var(--ink)]">
                  &ldquo;{contactItem.quote}&rdquo;
                </p>
              </div>

              <div
                data-hero-row="unclear"
                className={`rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 transition-all duration-100 ${
                  showCard2 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={modernItem.status} />
                    <span className="evidence text-[1rem] font-semibold text-[var(--ink)]">
                      &ldquo;{modernItem.label}&rdquo;
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-[0.875rem] text-[var(--ink-muted)]">
                  {modernItem.reason}
                </p>
              </div>

              <div
                data-hero-row="missing"
                className={`missing-box p-4 transition-all duration-100 ${
                  showCard3 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 shrink-0 rounded-[3px] border border-[var(--missing-pill-bg)] bg-[var(--paper)]"
                    />
                    <span className="text-[1.0625rem] font-semibold text-[var(--ink)]">
                      {pagesItem.label}
                    </span>
                  </div>
                  <StatusBadge status={pagesItem.status} />
                </div>
                <p className="mt-1 text-[0.875rem] font-medium text-[var(--missing-tint-fg)]">
                  To be confirmed before quoting.
                </p>
              </div>
            </div>
          </div>
        </BrowserFrame>

        {showConnectors ? (
          <ConnectorLines
            containerRef={cardWrapRef}
            pairs={connectorPairs}
            refreshKey={`${tick}-${paused}`}
            durationMs={interactiveLoop ? 350 : undefined}
          />
        ) : null}
      </div>

      {/* Hero-only handwritten note on the right pointing at the Missing row */}
      {showMissingNote ? (
        <div
          aria-hidden="true"
          className="mt-3 hidden items-center justify-end gap-2 lg:flex"
        >
          <svg viewBox="0 0 36 22" fill="none" className="h-5 w-9 shrink-0 text-[var(--hand-on-page)]">
            <path d="M34 14C20 14 10 10 4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M3 9.5L3.5 3.5L9.5 5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hero-hand-note inline-block rotate-1">
            Critical: timeline and budget
          </span>
        </div>
      ) : null}

      {showCallouts ? (
        <ol
          aria-label="Proof sheet margin callouts"
          className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {[
            { num: "1", text: "Their exact words" },
            { num: "2", text: "Vague word flagged" },
            { num: "3", text: "Nothing guessed" },
          ].map((c) => (
            <li
              key={c.num}
              className="flex items-center gap-2 text-[0.875rem] font-medium text-[var(--page-fg)]"
            >
              <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden="true" className="hidden sm:block shrink-0">
                <line x1="0" y1="5" x2="20" y2="5" stroke="var(--emerald)" strokeWidth="1" />
              </svg>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--emerald)] text-[0.875rem] font-semibold tabular-nums text-[var(--bg-deep)]">
                {c.num}
              </span>
              <span>{c.text}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
