import { Link } from "react-router-dom";

export function NothingToReviewCard() {
  return (
    <div className="mx-auto max-w-[1200px] py-12">
      <div className="editorial-card max-w-xl p-6">
        <h1 className="text-[var(--ink)]">Nothing to review yet</h1>
        <p className="mt-3 max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink-muted)]">
          Paste a client request first to generate your review, brief, and questions.
        </p>
        <div className="mt-6">
          <Link to="/tool/paste" className="btn-primary">
            Paste a request
          </Link>
        </div>
      </div>
    </div>
  );
}
