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
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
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
          className="border-b border-[var(--hairline)] bg-[var(--confirmed-bg)] px-4 py-3 text-[1rem] text-[var(--ink)]"
        >
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 sm:px-2">
            <div className="flex flex-wrap items-center gap-3">
              <span>Draft restored from this browser.</span>
              <button
                type="button"
                onClick={() => setClearDialogOpen(true)}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Clear draft
              </button>
            </div>
            <button
              type="button"
              onClick={dismissRestoredBanner}
              aria-label="Dismiss restored draft banner"
              className="inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-[6px] text-[var(--ink)] hover:bg-[var(--surface)]"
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
          className="border-b border-[var(--hairline)] bg-[var(--unclear-bg)] px-4 py-3 text-[1rem] text-[var(--unclear-fg)]"
        >
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 sm:px-2">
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

      <footer className="border-t border-[var(--hairline)] bg-[var(--surface)] py-6">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 px-4 text-[1rem] text-[var(--muted)] sm:px-6">
          <p>We never fill in what the client did not say.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/about" className="hover:text-[var(--ink)] underline-offset-4 hover:underline">
              About
            </Link>
            <Link to="/for-judges" className="hover:text-[var(--ink)] underline-offset-4 hover:underline">
              For judges
            </Link>
            {hasDraft ? (
              <button
                type="button"
                onClick={() => setClearDialogOpen(true)}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--missing-fg)] hover:underline underline-offset-4"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Clear draft</span>
              </button>
            ) : null}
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

      <Toast message={state.toastMessage} onDismiss={clearToast} />
    </div>
  );
}
