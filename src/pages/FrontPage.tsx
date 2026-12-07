import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { BeforeAfter } from "../components/visuals/BeforeAfter";
import { BriefShot } from "../components/visuals/BriefShot";
import { BrowserFrame } from "../components/visuals/BrowserFrame";
import { ChatScene } from "../components/visuals/ChatScene";
import { HandCircle } from "../components/visuals/HandCircle";
import { HandUnderline } from "../components/visuals/HandUnderline";
import { QuestionsShot } from "../components/visuals/QuestionsShot";
import { ReviewShot } from "../components/visuals/ReviewShot";
import { StampMark } from "../components/visuals/StampMark";
import {
  CheckLineIcon,
  QuestionLineIcon,
  WarningLineIcon,
} from "../components/visuals/StudioIcons";
import { DEMO_SHORT_TEXT } from "../components/visuals/sampleVisualData";
import { SAMPLE_PRESETS } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const FLAGS = [
  {
    id: "confirmed",
    label: "Confirmed",
    meaning: "The client said this clearly.",
    snippet: '"Needs a contact form"',
    iconClass: "text-[var(--confirmed-pill-fg)]",
    textClass: "text-[var(--confirmed-pill-fg)]",
    bgClass: "bg-[var(--confirmed-pill-bg)]",
    Icon: CheckLineIcon,
  },
  {
    id: "unclear",
    label: "Unclear",
    meaning: "The client mentioned it, but it is vague.",
    snippet: '"Build a modern website quickly"',
    iconClass: "text-[var(--unclear-pill-fg)]",
    textClass: "text-[var(--unclear-pill-fg)]",
    bgClass: "bg-[var(--unclear-pill-bg)]",
    Icon: WarningLineIcon,
  },
  {
    id: "missing",
    label: "Missing",
    meaning: "The client did not say anything about this.",
    snippet: "Number of pages: To be confirmed",
    iconClass: "text-[var(--missing-pill-fg)]",
    textClass: "text-[var(--missing-pill-fg)]",
    bgClass: "bg-[var(--missing-pill-bg)]",
    Icon: QuestionLineIcon,
  },
];

const HERO_STEPS = [
  {
    num: "1",
    title: "Paste",
    description: "Drop in the client's message.",
  },
  {
    num: "2",
    title: "Review",
    description: "See what is confirmed, unclear and missing.",
  },
  {
    num: "3",
    title: "Send questions",
    description: "Copy clear follow-up questions to the client.",
  },
];

export function FrontPage() {
  const { state, runAnalysis } = useDraftStore();
  const navigate = useNavigate();

  const handleOpenDemo = async () => {
    const ok = await runAnalysis(SAMPLE_PRESETS[0].text);
    if (ok) {
      navigate("/tool/review");
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] overflow-x-clip px-4 sm:px-6">
      {/* HERO: 5 columns text, 7 columns visuals overlapping edge */}
      <section
        aria-labelledby="front-hero-title"
        className="grid grid-cols-1 items-start gap-10 pb-20 pt-10 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-14"
      >
        {/* Left 5 columns */}
        <div className="space-y-7 lg:col-span-5 lg:space-y-8 lg:pr-4">
          <h1 id="front-hero-title" className="hero-h1 text-[var(--page-fg)]">
            A vague request is not a{" "}
            <span className="whitespace-nowrap">
              <HandUnderline>
                <em className="italic">brief</em>
              </HandUnderline>
              .
            </span>
          </h1>

          <p className="max-w-[42ch] text-[1.25rem] leading-[1.65] text-[var(--page-muted)] sm:text-[1.3125rem]">
            Paste a client message. See what they said, what is fuzzy, and what is missing.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link to="/tool/paste" className="btn-primary btn-hero-lg">
              Get started
            </Link>
            <button
              type="button"
              disabled={state.isAnalyzing}
              onClick={() => void handleOpenDemo()}
              className="btn-secondary-on-page btn-hero-lg"
            >
              {state.isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              ) : null}
              <span>See a 30-second demo</span>
            </button>
          </div>

          <p className="text-[1rem] leading-[1.6] text-[var(--page-muted)]">
            Works in your browser. Nothing is stored on a server.
          </p>

          <ol
            aria-label="How BriefReady works in three steps"
            className="grid grid-cols-1 gap-2 pt-1 md:grid-cols-3 md:gap-5"
          >
            {HERO_STEPS.map((step, idx) => (
              <li
                key={step.num}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="hero-flow-item relative flex min-w-0 flex-col"
              >
                <div className="editorial-card flex flex-1 flex-col p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--emerald)] text-[0.875rem] font-semibold tabular-nums text-[var(--bg-deep)]">
                      {step.num}
                    </span>
                    <span className="text-[1rem] leading-[1.3] font-semibold text-[var(--ink)]">
                      {step.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.875rem] leading-[1.45] text-[var(--ink-muted)]">
                    {step.description}
                  </p>
                </div>

                {idx < HERO_STEPS.length - 1 ? (
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 items-center justify-center pt-2 text-[var(--page-link)] md:pointer-events-none md:absolute md:-right-[18px] md:top-1/2 md:-translate-y-1/2 md:pt-0"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-4 w-4 md:hidden"
                    >
                      <path
                        d="M8 2V13M8 13L4.5 9.5M8 13L11.5 9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="hidden h-4 w-4 md:block"
                    >
                      <path
                        d="M2 8H13M13 8L9.5 4.5M13 8L9.5 11.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        {/* Right 7 columns: ReviewShot overlapping ChatScene edge */}
        <div className="grid grid-cols-1 items-start gap-6 lg:col-span-7 lg:grid-cols-12 lg:gap-0">
          <div className="relative z-0 lg:col-span-5 lg:mt-4 lg:pr-3">
            <ChatScene showArrow stacked showHeroAnnotations />
          </div>

          <div className="relative z-10 lg:col-span-7 lg:-ml-4">
            <ReviewShot
              interactiveLoop
              showCallouts
              stacked
              showConnectors
              showMissingNote
              tilt="right"
              taped
              revealOnScroll={false}
            />
          </div>
        </div>
      </section>

      {/* 01 THE PROBLEM (py-24 = 96px) */}
      <section
        aria-labelledby="section-problem-title"
        className="grid grid-cols-1 gap-8 border-t border-[var(--page-line)] py-20 lg:grid-cols-12 lg:py-24"
      >
        <div className="lg:col-span-2">
          <span
            className="evidence block text-[0.875rem] font-semibold text-[var(--page-muted)]"
            aria-hidden="true"
          >
            01
          </span>
          <h2 id="section-problem-title" className="mt-1 text-[var(--page-fg)]">
            The problem
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:col-span-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-8">
            <p className="pull-quote-72 text-[var(--page-fg)]">
              &ldquo;Build a <HandCircle>modern</HandCircle> website{" "}
              <HandCircle>quickly</HandCircle>&rdquo;
            </p>

            <p className="max-w-[54ch] text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
              A client sends one line. You say yes. Two weeks later they wanted ten pages and a shop.
            </p>
          </div>

          <aside
            aria-label="Unanswered client questions margin notes"
            className="space-y-3 border-t border-[var(--page-line)] pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-2"
          >
            <p className="margin-editorial-note">How many pages?</p>
            <p className="margin-editorial-note">What should it do?</p>
            <p className="margin-editorial-note">Who writes the content?</p>
            <p className="margin-editorial-note">What does &ldquo;quickly&rdquo; mean?</p>
          </aside>
        </div>
      </section>

      {/* 02 THE THREE FLAGS (py-36 = 144px) */}
      <section
        aria-labelledby="section-flags-title"
        className="grid grid-cols-1 gap-8 border-t border-[var(--page-line)] py-24 lg:grid-cols-12 lg:py-36"
      >
        <div className="lg:col-span-2">
          <span
            className="evidence block text-[0.875rem] font-semibold text-[var(--page-muted)]"
            aria-hidden="true"
          >
            02
          </span>
          <h2 id="section-flags-title" className="mt-1 text-[var(--page-fg)]">
            The three flags
          </h2>
        </div>

        <div className="lg:col-span-10">
          <div className="divide-y divide-[var(--page-line)] border-y border-[var(--page-line)]">
            {FLAGS.map(({ id, label, meaning, snippet, iconClass, textClass, bgClass, Icon }) => (
              <div
                key={id}
                className="grid grid-cols-1 items-baseline gap-4 py-6 md:grid-cols-12"
              >
                <div className="md:col-span-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.875rem] font-medium ${bgClass} ${textClass}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
                    <span>{label}</span>
                  </span>
                </div>

                <p className="text-[1.125rem] leading-[1.6] text-[var(--page-fg)] md:col-span-5">
                  {meaning}
                </p>

                <p className="evidence text-[0.9375rem] text-[var(--page-muted)] md:col-span-4 md:text-right">
                  {snippet}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 HOW IT WORKS (py-24 = 96px) */}
      <section
        aria-labelledby="section-how-title"
        className="grid grid-cols-1 gap-8 border-t border-[var(--page-line)] py-20 lg:grid-cols-12 lg:py-24"
      >
        <div className="lg:col-span-2">
          <span
            className="evidence block text-[0.875rem] font-semibold text-[var(--page-muted)]"
            aria-hidden="true"
          >
            03
          </span>
          <h2 id="section-how-title" className="mt-1 text-[var(--page-fg)]">
            How it works
          </h2>
        </div>

        <div className="space-y-20 lg:col-span-10">
          {/* Step 01: Paste (text left 5, visual right 7 overlapping edge) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="step-numeral-outline block" aria-hidden="true">
                01
              </span>
              <h3 className="text-[1.5rem] font-medium text-[var(--page-fg)]">
                Paste the raw message
              </h3>
              <p className="text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
                Drop in the client email or chat note without editing or tidying their words.
              </p>
            </div>

            <div className="lg:col-span-7 lg:-mr-6">
              <BrowserFrame
                url="briefready.app/tool/paste"
                tilt="left"
                taped
                ariaLabel="Paste step demonstration"
              >
                <div className="p-5 space-y-4">
                  <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4">
                    <p className="evidence text-[0.9375rem] leading-[1.7] text-[var(--ink)]">
                      {DEMO_SHORT_TEXT}
                    </p>
                  </div>
                  <BeforeAfter />
                </div>
              </BrowserFrame>
            </div>
          </div>

          {/* Step 02: Review (visual left 7 overlapping edge, text right 5) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-7 lg:-ml-6">
              <ReviewShot
                interactiveLoop={false}
                showCallouts={false}
                tilt="right"
                taped
              />
            </div>

            <div className="order-1 space-y-3 lg:order-2 lg:col-span-5 lg:pl-4">
              <span className="step-numeral-outline block" aria-hidden="true">
                02
              </span>
              <h3 className="text-[1.5rem] font-medium text-[var(--page-fg)]">
                Check quotes and gaps
              </h3>
              <p className="text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
                Every confirmed item traces back to verbatim client words. Vague phrases are marked for follow-up.
              </p>
            </div>
          </div>

          {/* Step 03: Brief (text left 5, visual right 7 overlapping edge) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="step-numeral-outline block" aria-hidden="true">
                03
              </span>
              <h3 className="text-[1.5rem] font-medium text-[var(--page-fg)]">
                Keep gaps visible
              </h3>
              <p className="text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
                Unsettled details stay marked To be confirmed so nothing turns into a silent assumption.
              </p>
            </div>

            <div className="lg:col-span-7 lg:-mr-6">
              <BriefShot tilt="left" taped />
            </div>
          </div>

          {/* Step 04: Questions (visual left 7 overlapping edge, text right 5) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-7 lg:-ml-6">
              <QuestionsShot tilt="right" taped />
            </div>

            <div className="order-1 space-y-3 lg:order-2 lg:col-span-5 lg:pl-4">
              <span className="step-numeral-outline block" aria-hidden="true">
                04
              </span>
              <h3 className="text-[1.5rem] font-medium text-[var(--page-fg)]">
                Send calm questions
              </h3>
              <p className="text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
                Review numbered follow-up questions beside a ready-to-copy client message.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 PROOF, NOT PROMISES (py-36 = 144px) */}
      <section
        aria-labelledby="section-proof-title"
        className="grid grid-cols-1 gap-8 border-t border-[var(--page-line)] py-24 lg:grid-cols-12 lg:py-36"
      >
        <div className="lg:col-span-2">
          <span
            className="evidence block text-[0.875rem] font-semibold text-[var(--page-muted)]"
            aria-hidden="true"
          >
            04
          </span>
          <h2 id="section-proof-title" className="mt-1 text-[var(--page-fg)]">
            Proof, not promises
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:col-span-10 lg:grid-cols-12">
          {/* Left: Verified quote + StampMark */}
          <div className="editorial-card flex flex-col justify-between gap-6 p-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="card-kicker text-[var(--confirmed-pill-bg)]">
                Verified verbatim match
              </p>
              <blockquote className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 text-[var(--ink)]">
                &ldquo;Needs a contact form&rdquo;
              </blockquote>
              <p className="text-[1rem] leading-[1.6] text-[var(--ink-muted)]">
                Found word-for-word at offset 39–51. Marked Confirmed.
              </p>
            </div>

            <div className="pt-2">
              <StampMark label="QUOTE VERIFIED" />
            </div>
          </div>

          {/* Right: Rejected unverifiable quote -> strike-through + missing tinted box */}
          <div className="editorial-card flex flex-col justify-between gap-6 p-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="card-kicker text-[var(--missing-tint-fg)]">
                Unverified claim rejected
              </p>
              <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 space-y-2">
                <p className="evidence text-[0.9375rem] text-[var(--ink-muted)] line-through">
                  &ldquo;Includes 8 custom pages&rdquo;
                </p>
                <p className="text-[0.9375rem] text-[var(--ink-muted)]">
                  Not found verbatim in the client message.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-line)] pt-4">
              <span className="text-[1rem] font-semibold text-[var(--ink)]">
                Pages or screens
              </span>
              <span className="missing-box inline-flex items-center gap-2 px-3.5 py-1 text-[0.9375rem] font-medium">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--missing-pill-bg)] bg-[var(--paper)]"
                />
                <span>To be confirmed</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 05 FOR JUDGES STRIP (py-24 = 96px) */}
      <section
        aria-labelledby="section-judges-title"
        className="grid grid-cols-1 items-center gap-6 border-t border-[var(--page-line)] py-20 lg:grid-cols-12 lg:py-24"
      >
        <div className="lg:col-span-2">
          <span
            className="evidence block text-[0.875rem] font-semibold text-[var(--page-muted)]"
            aria-hidden="true"
          >
            05
          </span>
          <h2 id="section-judges-title" className="sr-only">
            For judges
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-10">
          <p className="text-[1.25rem] font-medium text-[var(--page-fg)]">
            Reviewing this project? Start here.
          </p>
          <Link to="/for-judges" className="btn-secondary-on-page">
            Open judge guide
          </Link>
        </div>
      </section>

      {/* FINAL CTA (py-24 = 96px) */}
      <section
        aria-labelledby="section-final-cta"
        className="border-t border-[var(--page-line)] py-20 lg:py-24"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2
              id="section-final-cta"
              className="text-[2.25rem] leading-[1.1] text-[var(--page-fg)] md:text-[3rem]"
            >
              Ask before you <em className="italic">build</em>.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Link to="/tool/paste" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
