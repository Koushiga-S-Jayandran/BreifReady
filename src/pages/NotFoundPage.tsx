import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-16 sm:px-6">
      <div className="editorial-card p-6 space-y-4">
        <h1 className="text-[var(--ink)]">Page not found</h1>
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink-muted)]">
          That page does not exist. Return to the front page to explore BriefReady.
        </p>
        <div className="pt-2">
          <Link to="/" className="btn-primary">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
