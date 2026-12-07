import { Link } from "react-router-dom";

export function AboutPage() {
  return (
    <article className="mx-auto max-w-[720px] space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <h1 className="text-[var(--page-fg)]">About BriefReady</h1>
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
          Built for freelancers and small teams who want clear scope before starting work.
        </p>
      </header>

      <section className="editorial-card p-6 space-y-4">
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
          Most project friction begins when two people read the same short message differently.
        </p>
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
          BriefReady separates verified client statements from assumptions so both sides agree on the facts first.
        </p>
      </section>

      <div>
        <Link to="/tool/paste" className="btn-primary">
          Get started
        </Link>
      </div>
    </article>
  );
}
