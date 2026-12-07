import { AlertTriangle, ArrowLeft, HelpCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { NothingToReviewCard } from "../components/NothingToReviewCard";
import { useDraftStore } from "../store/draftStore";

export function ToolEvidencePage() {
  const { state } = useDraftStore();

  if (!state.analysis) {
    return (
      <div className="px-4 sm:px-6">
        <NothingToReviewCard />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-[var(--page-fg)]">Evidence ledger</h1>
          <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--page-muted)]">
            Every field traced back to the exact words in the client request.
          </p>
        </div>

        <Link to="/tool/review" className="btn-primary">
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to review</span>
        </Link>
      </div>

      <div className="editorial-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--paper-line)] bg-[var(--paper-2)] text-[1rem] font-semibold text-[var(--ink)]">
                <th scope="col" className="px-5 py-4">
                  Field
                </th>
                <th scope="col" className="px-5 py-4">
                  Value
                </th>
                <th scope="col" className="px-5 py-4">
                  Exact client words
                </th>
                <th scope="col" className="px-5 py-4">
                  Verified
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--paper-line)] text-[1rem] leading-[1.6]">
              {state.analysis.items.map((item) => {
                const displayValue =
                  item.source === "user_edit"
                    ? item.value?.trim() || "To be confirmed"
                    : item.status === "confirmed"
                      ? item.value ?? item.quote ?? "To be confirmed"
                      : "To be confirmed";

                return (
                  <tr key={item.id} className="align-top">
                    <td className="px-5 py-4 font-semibold text-[var(--ink)]">
                      {item.label}
                      {item.source === "user_edit" ? (
                        <span className="mt-1 inline-block rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-2 py-0.5 text-[0.875rem] font-medium text-[var(--ink)]">
                          Edited by you
                        </span>
                      ) : null}
                    </td>

                    <td className="px-5 py-4 text-[var(--ink)]">
                      {displayValue === "To be confirmed" ? (
                        <span className="missing-box inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[0.875rem] font-medium">
                          <span
                            aria-hidden="true"
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--missing-pill-bg)] bg-[var(--paper)]"
                          />
                          <span>To be confirmed</span>
                        </span>
                      ) : (
                        displayValue
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {item.quote ? (
                        <span className="evidence text-[var(--ink)]">
                          &ldquo;{item.quote}&rdquo;
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">Not mentioned</span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {item.quoteVerified ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--confirmed-pill-bg)] px-3 py-1 text-[0.875rem] font-medium text-[var(--confirmed-pill-fg)]">
                          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      ) : item.status === "missing" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--missing-pill-bg)] px-3 py-1 text-[0.875rem] font-medium text-[var(--missing-pill-fg)]">
                          <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Not mentioned</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--unclear-pill-bg)] px-3 py-1 text-[0.875rem] font-medium text-[var(--unclear-pill-fg)]">
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Unverified</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
