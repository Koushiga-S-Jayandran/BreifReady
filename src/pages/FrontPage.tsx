import { AlertTriangle, CheckCircle2, HelpCircle, Loader2, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SAMPLE_PRESETS } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const FOUR_STEPS = [
  {
    number: "01",
    title: "Paste",
    body: "Drop in one client email or chat message just as they wrote it.",
  },
  {
    number: "02",
    title: "Review",
    body: "See every confirmed fact backed by an exact quote, alongside vague words and gaps.",
  },
  {
    number: "03",
    title: "Brief",
    body: "Edit the structured brief and deliverables checklist without guessing missing terms.",
  },
  {
    number: "04",
    title: "Questions",
    body: "Copy prioritized follow-up questions in plain text or WhatsApp format.",
  },
];

const DEMO_LOOP_MS = 12000;
const TICK_MS = 500;
const TOTAL_TICKS = DEMO_LOOP_MS / TICK_MS; // 24 ticks = 12 seconds

export function FrontPage() {
  const { state, runAnalysis } = useDraftStore();
  const navigate = useNavigate();

  const [paused, setPaused] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  });
  const [tick, setTick] = useState<number>(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return 20;
    }
    return 3;
  });

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev + 1) % TOTAL_TICKS);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const handleOpenDemo = async () => {
    const ok = await runAnalysis(SAMPLE_PRESETS[0].text);
    if (ok) {
      navigate("/tool/review");
    }
  };

  // Visibility and active phrase states across the 12-second loop
  const showConfirmedRow = paused || tick >= 2;
  const showUnclearRow = paused || tick >= 8;
  const showMissingRow = paused || tick >= 14;

  const highlightContact = !paused && tick >= 2 && tick < 8;
  const highlightModern = !paused && tick >= 8 && tick < 14;

  return (
    <div className="mx-auto max-w-[1100px] space-y-16 px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero: left-aligned two columns */}
      <section aria-labelledby="front-hero-title" className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-6">
          <h1 id="front-hero-title" className="hero-h1 text-[var(--ink)]">
            A vague request is not a brief.
          </h1>
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--muted)]">
            Paste a client message. See what they said, what is fuzzy, and what is missing.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/tool/paste" className="btn-primary">
              Get started
            </Link>
            <button
              type="button"
              disabled={state.isAnalyzing}
              onClick={() => void handleOpenDemo()}
              className="btn-secondary"
            >
              {state.isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              ) : null}
              <span>See a 30-second demo</span>
            </button>
          </div>
        </div>

        {/* Right column: 12-second looping demo card with Pause button */}
        <div className="editorial-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
            <span className="text-[1rem] font-semibold text-[var(--ink)]">
              Sample message check
            </span>
            <button
              type="button"
              onClick={() => setPaused((prev) => !prev)}
              aria-pressed={paused}
              className="btn-inline"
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
          </div>

          {/* Annotated client quote */}
          <div className="mt-5 rounded-[8px] border border-[var(--hairline)] bg-[var(--paper)] p-5">
            <p className="evidence text-[var(--ink)]">
              Build a{" "}
              <span
                className={`underline-wavy-unclear rounded-[3px] px-0.5 transition-colors duration-200 ${
                  highlightModern ? "bg-[var(--unclear-bg)]" : ""
                }`}
              >
                modern
              </span>{" "}
              website{" "}
              <span className="underline-wavy-unclear">quickly</span>
              . Needs a{" "}
              <span
                className={`underline-solid-confirmed rounded-[3px] px-0.5 transition-colors duration-200 ${
                  highlightContact ? "bg-[var(--confirmed-bg)]" : ""
                }`}
              >
                contact form
              </span>
              .
            </p>
          </div>

          {/* Three flag rows sliding in */}
          <ul className="mt-5 space-y-3" aria-label="Detected flags in sample">
            <li
              className={`flex items-center justify-between gap-3 rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-3 transition-all duration-200 ${
                showConfirmedRow ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              <span className="inline-flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--confirmed-fg)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Confirmed</span>
              </span>
              <span className="text-[1rem] font-medium text-[var(--ink)]">
                Contact form
              </span>
            </li>

            <li
              className={`flex items-center justify-between gap-3 rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-3 transition-all duration-200 ${
                showUnclearRow ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              <span className="inline-flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--unclear-fg)]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Unclear</span>
              </span>
              <span className="evidence text-[1rem] font-medium text-[var(--ink)]">
                modern
              </span>
            </li>

            <li
              className={`flex items-center justify-between gap-3 rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-3 transition-all duration-200 ${
                showMissingRow ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              <span className="inline-flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--missing-fg)]">
                <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Missing</span>
              </span>
              <span className="text-[1rem] font-medium text-[var(--ink)]">
                Number of pages
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* The problem */}
      <section aria-labelledby="front-problem-title" className="border-t border-[var(--hairline)] pt-12 space-y-4">
        <h2 id="front-problem-title" className="text-[var(--ink)]">
          The problem
        </h2>
        <div className="editorial-card p-6 sm:p-8">
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            Client requests arrive as quick messages full of words like modern, simple, or soon.
            When teams fill in the gaps themselves, projects slip into rework before kickoff.
          </p>
        </div>
      </section>

      {/* The three flags */}
      <section aria-labelledby="front-flags-title" className="space-y-6">
        <h2 id="front-flags-title" className="text-[var(--ink)]">
          The three flags
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="editorial-card p-6">
            <div className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--confirmed-bg)] px-3 py-1 text-[0.875rem] font-semibold text-[var(--confirmed-fg)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Confirmed</span>
            </div>
            <p className="mt-3 text-[1.125rem] leading-[1.6] text-[var(--ink)]">
              The client said this clearly.
            </p>
          </div>

          <div className="editorial-card p-6">
            <div className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--unclear-bg)] px-3 py-1 text-[0.875rem] font-semibold text-[var(--unclear-fg)]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unclear</span>
            </div>
            <p className="mt-3 text-[1.125rem] leading-[1.6] text-[var(--ink)]">
              The client mentioned it, but it is vague.
            </p>
          </div>

          <div className="editorial-card p-6">
            <div className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--missing-bg)] px-3 py-1 text-[0.875rem] font-semibold text-[var(--missing-fg)]">
              <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Missing</span>
            </div>
            <p className="mt-3 text-[1.125rem] leading-[1.6] text-[var(--ink)]">
              The client did not say anything about this.
            </p>
          </div>
        </div>
      </section>

      {/* How it works in 4 steps */}
      <section aria-labelledby="front-steps-title" className="space-y-6">
        <h2 id="front-steps-title" className="text-[var(--ink)]">
          How it works
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_STEPS.map((step) => (
            <div key={step.number} className="editorial-card p-6">
              <span className="evidence font-semibold text-[var(--accent)]">
                {step.number}
              </span>
              <h3 className="mt-2 text-[1.25rem] leading-[1.4] font-semibold text-[var(--ink)]">
                {step.title}
              </h3>
              <p className="mt-2 text-[1rem] leading-[1.6] text-[var(--muted)]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section aria-label="Start using BriefReady" className="border-t border-[var(--hairline)] pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            Ready to check a real client message before quoting?
          </p>
          <Link to="/tool/paste" className="btn-secondary">
            Get started
          </Link>
        </div>
      </section>
    </div>
  );
}
