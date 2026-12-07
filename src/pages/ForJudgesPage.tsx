import { ArrowRight, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SAMPLE_PRESETS } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const FEATURE_MAP = [
  {
    feature: "Paste & length validation (4,000-char guard + 3 presets)",
    where: "Step 1: Paste",
    to: "/tool/paste",
  },
  {
    feature: "Confirmed / Unclear / Missing flags with verbatim quote verification",
    where: "Step 2: Review",
    to: "/tool/review",
  },
  {
    feature: "Vague-word highlights & clickable phrase-to-card linking",
    where: "Step 2: Review",
    to: "/tool/review",
  },
  {
    feature: "12-decision readiness score meter & breakdown",
    where: "Step 2: Review",
    to: "/tool/review",
  },
  {
    feature: "Evidence ledger (exact client quotes, offsets & verification status)",
    where: "Evidence Ledger",
    to: "/tool/evidence",
  },
  {
    feature: "Editable draft brief with To be confirmed & Edited by you markers",
    where: "Step 3: Brief",
    to: "/tool/brief",
  },
  {
    feature: "Deliverables checklist (add, edit, check off confirmed vs pending)",
    where: "Step 3: Brief",
    to: "/tool/brief",
  },
  {
    feature: "Prioritized client questions & WhatsApp / plain-text preview",
    where: "Step 4: Questions",
    to: "/tool/questions",
  },
  {
    feature: "Zero-assumption & local-only verification policy",
    where: "Trust page",
    to: "/trust",
  },
];

export function ForJudgesPage() {
  const { state, runAnalysis } = useDraftStore();
  const navigate = useNavigate();

  const handleLoadDemo = async () => {
    const ok = await runAnalysis(SAMPLE_PRESETS[0].text);
    if (ok) {
      navigate("/tool/review");
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <h1 className="text-[var(--page-fg)]">For judges</h1>
          <p className="max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--page-muted)]">
            Every core BriefReady feature mapped directly to the page where you can test it.
          </p>
        </div>

        <button
          type="button"
          disabled={state.isAnalyzing}
          onClick={() => void handleLoadDemo()}
          className="btn-primary"
        >
          {state.isAnalyzing ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          ) : null}
          <span>Load the demo and open the tool</span>
        </button>
      </header>

      <div className="editorial-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--paper-line)] bg-[var(--paper-2)] text-[1rem] font-semibold text-[var(--ink)]">
                <th scope="col" className="px-6 py-4">
                  Required feature
                </th>
                <th scope="col" className="px-6 py-4">
                  Where to inspect it
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--paper-line)] text-[1.125rem] leading-[1.6]">
              {FEATURE_MAP.map((row) => (
                <tr key={row.feature}>
                  <td className="px-6 py-4 text-[var(--ink)]">{row.feature}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={row.to}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--confirmed-pill-bg)] underline underline-offset-4 hover:text-[var(--ink)]"
                    >
                      <span>{row.where}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
