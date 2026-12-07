import { Link } from "react-router-dom";

const STEPS = [
  {
    step: "1. Paste",
    text: "Paste one raw client message, email, or chat note into Step 1.",
  },
  {
    step: "2. Review",
    text: "Inspect confirmed facts with exact client quotes alongside vague words and gaps.",
  },
  {
    step: "3. Brief",
    text: "Refine the structured draft brief and deliverables checklist while keeping missing fields marked To be confirmed.",
  },
  {
    step: "4. Questions",
    text: "Choose and reorder client questions, then copy a clear message for WhatsApp or email.",
  },
];

const TRACKED_DECISIONS = [
  "Project type",
  "Number of pages",
  "Core features",
  "Content owner",
  "Visual direction",
  "Launch deadline",
  "Budget",
  "Platform or stack",
  "Hosting and domain",
  "Revision rounds",
  "Sign-off criteria",
  "Final approver",
];

export function HowItWorksPage() {
  return (
    <article className="mx-auto max-w-[720px] space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <h1 className="text-[var(--page-fg)]">How it works</h1>
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
          BriefReady turns one messy client note into verified facts and calm follow-up questions.
        </p>
      </header>

      <section aria-labelledby="how-steps-heading" className="space-y-4">
        <h2 id="how-steps-heading" className="text-[var(--page-fg)]">
          Four clear steps
        </h2>
        <div className="space-y-4">
          {STEPS.map((item) => (
            <div key={item.step} className="editorial-card p-6">
              <h3 className="text-[1.25rem] leading-[1.4] font-semibold text-[var(--ink)]">
                {item.step}
              </h3>
              <p className="mt-2 max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink-muted)]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-decisions-heading" className="space-y-4">
        <h2 id="how-decisions-heading" className="text-[var(--page-fg)]">
          The 12 tracked decisions
        </h2>
        <div className="editorial-card p-6">
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TRACKED_DECISIONS.map((decision, idx) => (
              <li key={decision} className="text-[1rem] leading-[1.6] text-[var(--ink)]">
                <span className="evidence mr-2 text-[var(--ink-muted)]">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                <span>{decision}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div>
        <Link to="/tool/paste" className="btn-primary">
          Get started
        </Link>
      </div>
    </article>
  );
}
