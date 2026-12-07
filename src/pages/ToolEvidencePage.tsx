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
          <h1 className="text-[var(--ink)]">Evidence ledger</h1>
          <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--muted)]">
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
              <tr className="border-b border-[var(--hairline)] bg-[var(--paper)] text-[1rem] font-semibold text-[var(--ink)]">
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
            <tbody className="divide-y divide-[var(--hairline)] text-[1rem] leading-[1.6]">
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
                        <span className="mt-1 inline-block rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-2 py-0.5 text-[0.875rem] font-medium text-[var(--clay)]">
                          Edited by you
                        </span>
                      ) : null}
                    </td>

                    <td className="px-5 py-4 text-[var(--ink)]">
                      {displayValue === "To be confirmed" ? (
                        <span className="inline-block rounded-[6px] bg-[var(--unclear-bg)] px-2.5 py-0.5 text-[0.875rem] font-medium text-[var(--unclear-fg)]">
                          To be confirmed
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
                        <span className="text-[var(--muted)]">Not mentioned</span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {item.quoteVerified ? (
                        <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--confirmed-bg)] px-2.5 py-1 text-[0.875rem] font-medium text-[var(--confirmed-fg)]">
                          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      ) : item.status === "missing" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--missing-bg)] px-2.5 py-1 text-[0.875rem] font-medium text-[var(--missing-fg)]">
                          <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Not mentioned</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--unclear-bg)] px-2.5 py-1 text-[0.875rem] font-medium text-[var(--unclear-fg)]">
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
