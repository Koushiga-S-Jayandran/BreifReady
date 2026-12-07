import { RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDraftStore } from "../store/draftStore";
import { ConfirmDialog } from "./ConfirmDialog";
import { Header } from "./Header";
import { StepBar, type StepPath } from "./StepBar";
import { Toast } from "./Toast";

const ROUTE_TITLES: Record<string, string> = {
  "/": "BriefReady — A Vague Request Is Not a Brief",
  "/how-it-works": "How It Works — BriefReady",
  "/for-judges": "For Judges — BriefReady",
  "/trust": "Trust & Verification — BriefReady",
  "/about": "About — BriefReady",
  "/tool/paste": "Step 1: Paste Request — BriefReady",
  "/tool/review": "Step 2: Review — BriefReady",
  "/tool/brief": "Step 3: Brief & Checklist — BriefReady",
  "/tool/questions": "Step 4: Client Questions — BriefReady",
  "/tool/evidence": "Evidence Ledger — BriefReady",
};

const TOOL_STEP_PATHS: StepPath[] = [
  "/tool/paste",
  "/tool/review",
  "/tool/brief",
  "/tool/questions",
];

export function AppLayout() {
  const {
    state,
    isEvidenceStale,
    runAnalysis,
    dismissRestoredBanner,
    clearDraft,
    clearToast,
    undoDeleteQuestion,
  } = useDraftStore();

  const location = useLocation();
  const navigate = useNavigate();
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  // Page title & scroll to top on route navigation
  useEffect(() => {
    document.title = ROUTE_TITLES[location.pathname] ?? "Page Not Found — BriefReady";
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  const isToolRoute = location.pathname.startsWith("/tool");
  const activeStepPath = TOOL_STEP_PATHS.includes(location.pathname as StepPath)
    ? (location.pathname as StepPath)
    : null;

  const showStaleBanner =
    isEvidenceStale &&
    (location.pathname === "/tool/review" ||
      location.pathname === "/tool/brief" ||
      location.pathname === "/tool/questions" ||
      location.pathname === "/tool/evidence");

  const showRestoredBanner = isToolRoute && state.restoredBannerVisible;
  const hasDraft = Boolean(state.requestText.trim() || state.analysis);

  return (
    <div className="flex min-h-screen flex-col text-[var(--page-fg)]">
      <a
        href="#main-content"
        className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>

      <Header />

      {isToolRoute ? (
        <StepBar currentPath={activeStepPath} hasAnalysis={Boolean(state.analysis)} />
      ) : null}

      {/* Restored draft banner (inside tool pages) */}
      {showRestoredBanner ? (
        <div
          role="status"
          className="border-b border-[var(--paper-line)] bg-[var(--confirmed-hl)] px-4 py-3 text-[1rem] text-[var(--ink)]"
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 sm:px-2">
            <div className="flex flex-wrap items-center gap-3">
              <span>Draft restored from this browser.</span>
              <button
                type="button"
                onClick={() => setClearDialogOpen(true)}
                className="font-semibold text-[var(--confirmed-pill-bg)] underline underline-offset-4"
              >
                Clear draft
              </button>
            </div>
            <button
              type="button"
              onClick={dismissRestoredBanner}
              aria-label="Dismiss restored draft banner"
              className="inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-[var(--paper)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Stale-evidence guard banner */}
      {showStaleBanner ? (
        <div
          role="alert"
          className="border-b border-[var(--paper-line)] bg-[var(--unclear-hl)] px-4 py-3 text-[1rem] text-[var(--ink)]"
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 sm:px-2">
            <span>The original request text changed after analysis. Quotes may be out of date.</span>
            <button
              type="button"
              onClick={async () => {
                const ok = await runAnalysis();
                if (ok) navigate("/tool/review");
              }}
              className="btn-inline text-[1rem]"
            >
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Re-analyze updated text</span>
            </button>
          </div>
        </div>
      ) : null}

      <main
        id="main-content"
        key={location.pathname}
        className="animate-page-fade flex-1"
      >
        <Outlet />
      </main>

      {/* Three-column footer with --bg-deep background and --bg-line top rule */}
      <footer className="border-t border-[var(--bg-line)] bg-[var(--bg-deep)] py-12 text-[var(--on-dark)]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 text-[1rem] sm:px-6 md:grid-cols-3">
          <div className="space-y-2">
            <p
              style={{ fontFamily: '"Newsreader", Georgia, serif' }}
              className="text-[1.25rem] font-normal text-[var(--on-dark)]"
            >
              BriefReady
            </p>
            <p className="max-w-[34ch] text-[var(--on-dark-muted)]">
              We never fill in what the client did not say.
            </p>
          </div>

          <nav aria-label="Footer site links" className="space-y-2">
            <p className="font-semibold text-[var(--on-dark)]">Guide</p>
            <ul className="space-y-1.5 text-[var(--emerald)]">
              <li>
                <Link to="/how-it-works" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  How it works
                </Link>
              </li>
              <li>
                <Link to="/for-judges" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  For judges
                </Link>
              </li>
              <li>
                <Link to="/trust" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  Trust
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  About
                </Link>
              </li>
            </ul>
          </nav>

          <div className="space-y-2">
            <p className="font-semibold text-[var(--on-dark)]">Workspace</p>
            <ul className="space-y-1.5 text-[var(--emerald)]">
              <li>
                <Link to="/tool/paste" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  Paste a request
                </Link>
              </li>
              <li>
                <Link to="/tool/evidence" className="hover:text-[var(--on-dark)] underline-offset-4 hover:underline">
                  Evidence ledger
                </Link>
              </li>
              {hasDraft ? (
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={() => setClearDialogOpen(true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--missing-pill-bg)] hover:text-[var(--on-dark)] hover:underline underline-offset-4"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Clear draft</span>
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </footer>

      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear current draft?"
        description="This removes your pasted request, review edits, and saved browser draft."
        confirmLabel="Clear draft"
        destructive
        onCancel={() => setClearDialogOpen(false)}
        onConfirm={() => {
          clearDraft();
          setClearDialogOpen(false);
          if (isToolRoute) {
            navigate("/tool/paste");
          }
        }}
      />

      <Toast
        message={state.toastMessage}
        actionLabel={state.toastActionType === "undo-delete" ? "Undo" : null}
        onAction={state.toastActionType === "undo-delete" ? undoDeleteQuestion : undefined}
        onDismiss={clearToast}
      />
    </div>
  );
}
