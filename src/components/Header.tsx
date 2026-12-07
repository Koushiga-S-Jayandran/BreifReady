import { Moon, Sun } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useDraftStore } from "../store/draftStore";

export function Header() {
  const { state, toggleTheme } = useDraftStore();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `min-h-[2.75rem] inline-flex items-center px-2 py-1 text-[1rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
      isActive
        ? "border-b-2 border-[var(--emerald)] text-[var(--on-dark)] font-semibold"
        : "text-[var(--on-dark-muted)] hover:text-[var(--on-dark)]"
    }`;

  return (
    <header className="border-b border-[var(--bg-line)] bg-[var(--bg-deep)] text-[var(--on-dark)]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-6">
        {/* Wordmark with bracket-quote mark */}
        <Link
          to="/"
          className="inline-flex min-h-[2.75rem] items-center gap-2.5 whitespace-nowrap shrink-0 text-[var(--on-dark)]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 text-[var(--emerald)]"
          >
            <path d="M8 4H5V20H8" />
            <path d="M12.5 9.5C12.5 8.2 13.4 7.3 14.5 7V11H12.5V9.5Z" />
            <path d="M17.5 9.5C17.5 8.2 18.4 7.3 19.5 7V11H17.5V9.5Z" />
            <path d="M16 20H19V4H16" />
          </svg>
          <span
            style={{
              fontFamily: '"Newsreader", Georgia, serif',
              letterSpacing: "-0.025em",
            }}
            className="text-[1.5rem] font-normal"
          >
            BriefReady
          </span>
        </Link>

        {/* Navigation links */}
        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--bg-line)] pt-2 md:order-2 md:w-auto md:border-t-0 md:pt-0"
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

        {/* Theme toggle + Primary button */}
        <div className="order-2 flex items-center gap-3 shrink-0 md:order-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              state.theme === "dark"
                ? "Switch to light paper theme"
                : "Switch to dark green theme"
            }
            className="inline-flex h-[3rem] w-[3rem] items-center justify-center rounded-[8px] border border-[var(--bg-line)] bg-transparent text-[var(--on-dark)] transition-colors hover:border-[var(--emerald)] hover:text-[var(--emerald)]"
          >
            {state.theme === "dark" ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <Link to="/tool/paste" className="btn-primary">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
