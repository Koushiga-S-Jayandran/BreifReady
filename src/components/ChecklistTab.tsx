import { Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { formatChecklistPlainText } from "../lib/copyFormats";
import type { ChecklistEntry } from "../lib/types";

interface ChecklistTabProps {
  entries: ChecklistEntry[];
  onToggleEntry: (entryId: string) => void;
  onUpdateEntry: (entryId: string, text: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onAddEntry: (group: "confirmed" | "pending", text: string) => void;
  onRequestCopy: (title: string, textToCopy: string, toastMessage: string) => void;
}

export function ChecklistTab({
  entries,
  onToggleEntry,
  onUpdateEntry,
  onDeleteEntry,
  onAddEntry,
  onRequestCopy,
}: ChecklistTabProps) {
  const [newConfirmedText, setNewConfirmedText] = useState("");
  const [newPendingText, setNewPendingText] = useState("");

  const confirmedEntries = entries.filter((e) => e.group === "confirmed");
  const pendingEntries = entries.filter((e) => e.group === "pending");
  const doneCount = confirmedEntries.filter((e) => e.checked).length;

  const renderGroup = (
    title: string,
    group: "confirmed" | "pending",
    rows: ChecklistEntry[],
    draftInput: string,
    setDraftInput: (val: string) => void,
    placeholder: string
  ) => (
    <section className="editorial-card p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[var(--ink)]">{title}</h2>
          {group === "confirmed" ? (
            <p className="mt-1 text-[1rem] tabular-nums text-[var(--muted)]">
              {doneCount} of {rows.length} confirmed deliverables done
            </p>
          ) : (
            <p className="mt-1 text-[1rem] text-[var(--muted)]">
              Items waiting on client confirmation
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={rows.length === 0}
          onClick={() =>
            onRequestCopy(
              group === "confirmed" ? "Copy confirmed list?" : "Copy pending list?",
              formatChecklistPlainText(entries, group),
              group === "confirmed" ? "Confirmed deliverables copied" : "Pending decisions copied"
            )
          }
          className="btn-inline disabled:opacity-45"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          <span>{group === "confirmed" ? "Copy confirmed" : "Copy pending"}</span>
        </button>
      </div>

      <ul className="space-y-3">
        {rows.length === 0 ? (
          <li className="rounded-[8px] border border-dashed border-[var(--hairline)] px-4 py-3 text-[1rem] text-[var(--muted)]">
            No items yet. Add one below.
          </li>
        ) : (
          rows.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center gap-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--paper)] px-4 py-3"
            >
              <input
                id={`chk-box-${entry.id}`}
                type="checkbox"
                checked={entry.checked}
                onChange={() => onToggleEntry(entry.id)}
                aria-label={`Mark "${entry.text}" complete`}
                className="h-5 w-5 shrink-0 rounded-[4px] border-[var(--hairline)] accent-[var(--accent)]"
              />
              <input
                type="text"
                value={entry.text}
                onChange={(e) => onUpdateEntry(entry.id, e.target.value)}
                aria-label="Checklist row text"
                className={`min-w-0 flex-1 bg-transparent text-[1.125rem] leading-[1.6] focus:outline-none ${
                  entry.checked ? "text-[var(--muted)] line-through" : "text-[var(--ink)]"
                }`}
              />
              <button
                type="button"
                onClick={() => onDeleteEntry(entry.id)}
                aria-label={`Delete "${entry.text}"`}
                className="inline-flex min-h-[2.75rem] min-w-[2.75rem] shrink-0 items-center justify-center rounded-[6px] text-[var(--muted)] transition-colors hover:bg-[var(--missing-bg)] hover:text-[var(--missing-fg)]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))
        )}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draftInput.trim()) return;
          onAddEntry(group, draftInput);
          setDraftInput("");
        }}
        className="flex flex-wrap items-center gap-3 pt-2"
      >
        <input
          type="text"
          value={draftInput}
          onChange={(e) => setDraftInput(e.target.value)}
          placeholder={placeholder}
          aria-label={`Add custom item to ${title}`}
          className="min-h-[3rem] min-w-[200px] flex-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-4 py-2 text-[1.125rem] text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draftInput.trim()}
          className="btn-inline min-h-[3rem] disabled:opacity-45"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add row</span>
        </button>
      </form>
    </section>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6">
        <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--muted)]">
          Check off confirmed work as you go.
        </p>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={() =>
            onRequestCopy(
              "Copy checklist?",
              formatChecklistPlainText(entries),
              "Checklist copied"
            )
          }
          className="btn-inline disabled:opacity-45"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          <span>Copy checklist</span>
        </button>
      </div>

      <div className="space-y-8">
        {renderGroup(
          "Confirmed deliverables",
          "confirmed",
          confirmedEntries,
          newConfirmedText,
          setNewConfirmedText,
          "Add a confirmed deliverable…"
        )}
        {renderGroup(
          "Pending client decision",
          "pending",
          pendingEntries,
          newPendingText,
          setNewPendingText,
          "Add a pending decision…"
        )}
      </div>
    </div>
  );
}
