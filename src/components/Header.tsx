import { Link, NavLink } from "react-router-dom";

export function Header() {
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `min-h-[2.75rem] inline-flex items-center px-1 py-1 text-[1rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
      isActive
        ? "text-[var(--ink)] underline decoration-2 underline-offset-4"
        : "text-[var(--muted)] hover:text-[var(--ink)]"
    }`;

  return (
    <header className="border-b border-[var(--hairline)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Wordmark */}
        <Link
          to="/"
          style={{ fontFamily: '"Fraunces", Georgia, serif', letterSpacing: "-0.02em" }}
          className="inline-flex min-h-[2.75rem] items-center text-[1.5rem] font-medium whitespace-nowrap shrink-0 text-[var(--ink)]"
        >
          BriefReady
        </Link>

        {/* Zone 2: Navigation links */}
        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full flex-wrap items-center gap-x-6 gap-y-1 border-t border-[var(--hairline)] pt-2 md:order-2 md:w-auto md:border-t-0 md:pt-0"
        >
          <NavLink to="/how-it-works" className={navLinkClass}>
            How it works
          </NavLink>
          <NavLink to="/for-judges" className={navLinkClass}>
            For judges
          </NavLink>
          <NavLink to="/trust" className={navLinkClass}>
            Trust
          </NavLink>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="order-2 shrink-0 md:order-3">
          <Link to="/tool/paste" className="btn-primary">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
