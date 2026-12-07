import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Check,
  HardDrive,
  PencilLine,
  Quote,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "./StatusBadge";

const TRUST_BADGES = [
  {
    label: "Verbatim quotes only",
    iconLabel: "Verbatim quote icon",
    Icon: Quote,
  },
  {
    label: "Unverified quotes become Unclear",
    iconLabel: "Unverified quote warning icon",
    Icon: AlertTriangle,
  },
  {
    label: "Stays in your browser",
    iconLabel: "Browser local storage icon",
    Icon: HardDrive,
  },
  {
    label: "You approve before anything is sent",
    iconLabel: "Human approval check icon",
    Icon: UserCheck,
  },
] as const;

const PILLAR_CARDS = [
  {
    id: "quote-verification",
    title: "Quote verification",
    summary: "Only exact client words count as confirmed.",
    iconLabel: "Quote verification shield icon",
    Icon: ShieldCheck,
    cardAccentClass: "",
    circleClass:
      "bg-[var(--confirmed-hl)] text-[var(--confirmed-pill-bg)] border border-[var(--confirmed-pill-bg)]",
    checkClass:
      "bg-[var(--confirmed-hl)] text-[var(--confirmed-pill-bg)]",
    points: [
      "Every confirmed item must match the client's exact words.",
      "If a quote cannot be matched in the normalized request text, it is downgraded to Unclear.",
      'Anything you add yourself is labeled "Edited by you" and never shown as the client\'s words.',
    ],
  },
  {
    id: "local-storage",
    title: "Local storage",
    summary: "Private by default inside your browser.",
    iconLabel: "Local browser storage icon",
    Icon: HardDrive,
    cardAccentClass: "!border-[var(--confirmed-pill-bg)]",
    circleClass:
      "bg-[var(--paper-2)] text-[var(--confirmed-pill-bg)] border-2 border-[var(--confirmed-pill-bg)]",
    checkClass:
      "bg-[var(--paper-2)] text-[var(--confirmed-pill-bg)] border border-[var(--confirmed-pill-bg)]",
    points: [
      "Drafts stay in your browser using localStorage.",
      "Nothing leaves your device.",
    ],
  },
  {
    id: "human-signoff",
    title: "Human sign-off",
    summary: "You stay in control of every reply.",
    iconLabel: "Human sign-off approval icon",
    Icon: UserCheck,
    cardAccentClass: "",
    circleClass:
      "bg-[var(--unclear-hl)] text-[var(--unclear-pill-fg)] border border-[var(--unclear-pill-bg)]",
    checkClass:
      "bg-[var(--unclear-hl)] text-[var(--unclear-pill-fg)]",
    points: [
      "Nothing is ever sent to a client automatically.",
      "You confirm before copying any brief or question list.",
    ],
  },
] as const;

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
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="section-proof-title"
      className={`border-t border-[var(--page-line)] py-24 lg:py-32 frame-reveal ${
        revealed ? "frame-reveal-visible" : ""
      }`}
    >
      <div className="space-y-10">
        {/* 1. Section header */}
        <header className="space-y-3">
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
            <p className="text-[0.8125rem] font-semibold tracking-[0.14em] uppercase text-[var(--page-link)]">
              TRUST
            </p>
          </div>

          <h2
            id="section-proof-title"
            className="max-w-[26ch] text-[2rem] leading-[1.14] text-[var(--page-fg)] md:text-[2.625rem]"
          >
            BriefReady never fills in what the client did not say.
          </h2>

          <p className="max-w-[58ch] text-[1.125rem] leading-[1.65] text-[var(--page-muted)]">
            Every confirmed fact requires the client&apos;s own words.
          </p>
        </header>

        {/* 2. At-a-glance badge row (2x2 on mobile, 4-column on desktop) */}
        <ul
          aria-label="Core verification guarantees"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {TRUST_BADGES.map(({ label, iconLabel, Icon }) => (
            <li
              key={label}
              className="flex items-center gap-2.5 rounded-[8px] border border-[var(--page-line)] bg-[var(--page-panel)] px-3.5 py-2.5 text-[var(--page-fg)]"
            >
              <Icon
                role="img"
                aria-label={iconLabel}
                className="h-4 w-4 shrink-0 text-[var(--page-link)]"
                strokeWidth={1.75}
              />
              <span className="text-[0.875rem] font-medium leading-[1.35] sm:text-[0.9375rem]">
                {label}
              </span>
            </li>
          ))}
        </ul>

        {/* 3. Three pillar cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {PILLAR_CARDS.map(
            ({
              id,
              title,
              summary,
              iconLabel,
              Icon,
              cardAccentClass,
              circleClass,
              checkClass,
              points,
            }) => (
              <article
                key={id}
                className={`editorial-card flex flex-col p-6 transition-transform duration-200 hover:-translate-y-0.5 ${cardAccentClass}`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${circleClass}`}
                  >
                    <Icon
                      role="img"
                      aria-label={iconLabel}
                      className="h-6 w-6"
                      strokeWidth={1.75}
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-sans text-[1.1875rem] font-bold leading-[1.3] tracking-normal text-[var(--ink)]">
                      {title}
                    </h3>
                    <p className="text-[0.9375rem] leading-[1.45] text-[var(--ink-muted)]">
                      {summary}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 flex-1 space-y-3 border-t border-[var(--paper-line)] pt-4">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[0.9375rem] leading-[1.55] text-[var(--ink)]"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${checkClass}`}
                      >
                        <Check
                          role="img"
                          aria-label="Included guarantee"
                          className="h-3.5 w-3.5"
                          strokeWidth={2.25}
                        />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          )}
        </div>

        {/* 4. Visual proof strip */}
        <div
          aria-label="How claims are verified"
          className="editorial-card space-y-4 p-5 sm:p-6"
        >
          <p className="card-kicker">How every claim is checked</p>

          <div className="space-y-3">
            {/* Row 1: Verbatim quote -> Confirmed */}
            <div className="flex flex-col items-start gap-3 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 md:flex-row md:items-center md:justify-between md:gap-4">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <span className="evidence rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3 py-1.5 text-[0.9375rem] text-[var(--ink)]">
                  &ldquo;contact form&rdquo;
                </span>
                <span className="text-[0.875rem] text-[var(--ink-muted)]">
                  from client message
                </span>
              </div>

              <div className="flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--ink)] md:shrink-0">
                <ArrowDown
                  role="img"
                  aria-label="Matched verbatim flow"
                  className="h-4 w-4 shrink-0 text-[var(--confirmed-pill-bg)] md:hidden"
                />
                <ArrowRight
                  role="img"
                  aria-label="Matched verbatim flow"
                  className="hidden h-4 w-4 shrink-0 text-[var(--confirmed-pill-bg)] md:block"
                />
                <span>Matched verbatim</span>
              </div>

              <div className="md:shrink-0">
                <StatusBadge status="confirmed" />
              </div>
            </div>

            {/* Row 2: Paraphrased / unverified phrase -> Unclear */}
            <div className="flex flex-col items-start gap-3 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 md:flex-row md:items-center md:justify-between md:gap-4">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <span className="evidence rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3 py-1.5 text-[0.9375rem] text-[var(--ink)]">
                  &ldquo;Includes 8 custom pages&rdquo;
                </span>
                <span className="text-[0.875rem] text-[var(--ink-muted)]">
                  paraphrased phrase
                </span>
              </div>

              <div className="flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--ink)] md:shrink-0">
                <ArrowDown
                  role="img"
                  aria-label="No exact match flow"
                  className="h-4 w-4 shrink-0 text-[var(--unclear-pill-fg)] md:hidden"
                />
                <ArrowRight
                  role="img"
                  aria-label="No exact match flow"
                  className="hidden h-4 w-4 shrink-0 text-[var(--unclear-pill-fg)] md:block"
                />
                <span>No exact match</span>
              </div>

              <div className="md:shrink-0">
                <StatusBadge status="unclear" />
              </div>
            </div>

            {/* Row 3: Distinct outlined "Edited by you" badge next to user-typed value */}
            <div className="flex flex-col items-start gap-3 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 md:flex-row md:items-center md:justify-between md:gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-[8px] border-2 border-[var(--confirmed-pill-bg)] bg-[var(--paper)] px-3 py-1 text-[0.875rem] font-semibold text-[var(--confirmed-pill-bg)] whitespace-nowrap shrink-0">
                  <PencilLine
                    role="img"
                    aria-label="Edited by you pencil icon"
                    className="h-4 w-4 shrink-0"
                  />
                  <span>Edited by you</span>
                </span>
                <span className="text-[0.875rem] text-[var(--ink-muted)]">
                  typed by you, never shown as client words
                </span>
              </div>

              <span className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-1.5 text-[0.9375rem] font-medium text-[var(--ink)]">
                Launch target: 20 January
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
