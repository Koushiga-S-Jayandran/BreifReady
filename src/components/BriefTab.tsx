import { ChevronDown, Copy, FileCode2, PencilLine } from "lucide-react";
import { Fragment, useState } from "react";
import { buildBriefSections, type BriefRow } from "../lib/brief";
import { formatBriefMarkdown, formatBriefPlainText } from "../lib/copyFormats";
import type { ReviewItem } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

interface BriefTabProps {
  items: ReviewItem[];
  onUpdateItem: (itemId: string, patch: { value?: string | null }) => void;
  onRequestCopy: (title: string, textToCopy: string, toastMessage: string) => void;
}

function BriefFieldRow({
  row,
  onUpdateItem,
}: {
  row: BriefRow;
  onUpdateItem: (itemId: string, patch: { value?: string | null }) => void;
}) {
  const [editingValue, setEditingValue] = useState<string | null>(null);
  const [showEvidence, setShowEvidence] = useState(false);

  const currentValue = editingValue !== null ? editingValue : row.value;
  const showAmberPill =
    row.isToBeConfirmed || currentValue.trim() === "" || currentValue.trim() === "To be confirmed";

  return (
    <div className="editorial-card p-6 space-y-3">
      {/* Label above value */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor={`brief-field-${row.itemId}`}
          className="text-[1.25rem] leading-[1.4] font-semibold text-[var(--ink)]"
        >
          {row.label}
        </label>

        {row.source === "user_edit" ? (
          <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-3 py-1 text-[0.875rem] font-medium text-[var(--clay)] whitespace-nowrap">
            <PencilLine className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Edited by you</span>
          </span>
        ) : (
          <StatusBadge status={row.status} />
        )}
      </div>

      {/* Value input */}
      <div>
        <input
          id={`brief-field-${row.itemId}`}
          type="text"
          value={currentValue}
          onFocus={() => {
            setEditingValue(row.value === "To be confirmed" ? "" : row.value);
          }}
          onChange={(e) => {
            const next = e.target.value;
            setEditingValue(next);
            if (next.trim() && next.trim() !== "To be confirmed") {
              onUpdateItem(row.itemId, { value: next });
            }
          }}
          onBlur={() => {
            const trimmed = (editingValue ?? "").trim();
            if (trimmed && trimmed !== "To be confirmed") {
              onUpdateItem(row.itemId, { value: trimmed });
            } else if (row.source === "user_edit") {
              onUpdateItem(row.itemId, { value: null });
            }
            setEditingValue(null);
          }}
          placeholder="To be confirmed"
          aria-label={`${row.label} value`}
          className={`w-full transition-colors focus:outline-none ${
            showAmberPill
              ? "rounded-full border border-[var(--unclear-fg)]/35 bg-[var(--unclear-bg)] px-4 py-2.5 text-[1.125rem] font-medium text-[var(--unclear-fg)] placeholder:text-[var(--unclear-fg)]/70"
              : "rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-4 py-2.5 text-[1.125rem] text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)]"
          }`}
        />
      </div>

      {/* Supporting quote revealed under Show evidence toggle */}
      {row.quote ? (
        <div>
          <button
            type="button"
            onClick={() => setShowEvidence((prev) => !prev)}
            aria-expanded={showEvidence}
            className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-[1rem] font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            <span>{showEvidence ? "Hide evidence" : "Show evidence"}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${showEvidence ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          {showEvidence ? (
            <blockquote className="mt-2 rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-4 py-3 text-[var(--ink)]">
              &ldquo;{row.quote}&rdquo;
            </blockquote>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function BriefTab({ items, onUpdateItem, onRequestCopy }: BriefTabProps) {
  const sections = buildBriefSections(items);

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6">
        <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--muted)]">
          Edit any field below. Unresolved items stay marked To be confirmed.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              onRequestCopy(
                "Copy full brief?",
                formatBriefPlainText(sections),
                "Brief copied"
              )
            }
            className="btn-inline"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copy full brief</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onRequestCopy(
                "Copy brief as Markdown?",
                formatBriefMarkdown(sections),
                "Brief copied"
              )
            }
            className="btn-inline"
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" />
            <span>Copy as Markdown</span>
          </button>
        </div>
      </div>

      <div className="space-y-12">
        {sections.map((section) =>
          section.rows.length > 0 ? (
            <section key={section.id} aria-labelledby={`brief-sec-${section.id}`} className="space-y-4">
              <h2 id={`brief-sec-${section.id}`} className="text-[var(--ink)]">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.rows.map((row, idx) => (
                  <Fragment key={row.itemId}>
                    {idx > 0 && idx % 5 === 0 ? (
                      <hr className="border-[var(--hairline)]" />
                    ) : null}
                    <BriefFieldRow row={row} onUpdateItem={onUpdateItem} />
                  </Fragment>
                ))}
              </div>
            </section>
          ) : null
        )}
      </div>
    </div>
  );
}
