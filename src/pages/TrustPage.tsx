import { Link } from "react-router-dom";

export function TrustPage() {
  return (
    <article className="mx-auto max-w-[720px] space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <h1 className="text-[var(--page-fg)]">Trust and verification</h1>
        <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
          BriefReady never fills in what the client did not say. Every confirmed fact requires client words.
        </p>
      </header>

      <section aria-labelledby="trust-quotes-heading" className="space-y-4">
        <h2 id="trust-quotes-heading" className="text-[var(--page-fg)]">
          Quote verification
        </h2>
        <div className="editorial-card p-6 space-y-4">
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            Every confirmed item must match verbatim words inside the client message.
          </p>
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            If a quote cannot be matched in the normalized request text, it is downgraded to Unclear.
          </p>
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            If you supply a value yourself, the item stays marked Edited by you and never pretends the client wrote it.
          </p>
        </div>
      </section>

      <section aria-labelledby="trust-privacy-heading" className="space-y-4">
        <h2 id="trust-privacy-heading" className="text-[var(--page-fg)]">
          Local storage and human sign-off
        </h2>
        <div className="editorial-card p-6 space-y-4">
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            Drafts stay inside your browser under localStorage so nothing leaves your device.
          </p>
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--ink)]">
            Nothing is ever sent automatically to a client. You confirm before copying any brief or question list.
          </p>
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
