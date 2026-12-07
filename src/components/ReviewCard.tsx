import {
  Calendar,
  Check,
  ChevronDown,
  Compass,
  Crosshair,
  MessageSquarePlus,
  Package,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ItemCategory, ReviewItem } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

interface ReviewCardProps {
  item: ReviewItem;
  isExpanded: boolean;
  isSelected: boolean;
  isInQuestions: boolean;
  onToggleExpand: (itemId: string) => void;
  onShowInRequest: (itemId: string) => void;
  onUpdateItem: (itemId: string, patch: { label?: string; value?: string | null }) => void;
  onToggleQuestion: (itemId: string) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

const CATEGORY_ICONS: Record<ItemCategory, typeof Compass> = {
  deliverable: Package,
  feature: SlidersHorizontal,
  constraint: ShieldAlert,
  date: Calendar,
  responsibility: UserCheck,
  decision: Compass,
};

export function ReviewCard({
  item,
  isExpanded,
  isSelected,
  isInQuestions,
  onToggleExpand,
  onShowInRequest,
  onUpdateItem,
  onToggleQuestion,
  cardRef,
}: ReviewCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(item.label);
  const [draftValue, setDraftValue] = useState(item.value ?? "");

  useEffect(() => {
    setDraftLabel(item.label);
    setDraftValue(item.value ?? "");
  }, [item.label, item.value]);

  const CategoryIcon = CATEGORY_ICONS[item.category];
  const hasVerifiedQuote = item.quoteVerified && item.quote !== null && item.quoteStart !== null;

  const quoteStyleClass =
    item.status === "confirmed"
      ? "border-l-[3px] border-l-[var(--confirmed-fg)] bg-[var(--confirmed-bg)]"
      : "border-l-[3px] border-l-[var(--unclear-fg)] bg-[var(--unclear-bg)]";

  const handleSaveEdit = () => {
    const cleanLabel = draftLabel.trim() || item.label;
    const cleanValue = draftValue.trim();
    onUpdateItem(item.id, {
      label: cleanLabel,
      value: cleanValue ? cleanValue : null,
    });
    setEditing(false);
  };

  return (
    <article
      ref={cardRef}
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`${item.label}, status ${item.status}`}
      onClick={() => {
        if (!editing) onToggleExpand(item.id);
      }}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleExpand(item.id);
        }
      }}
      className={`editorial-card cursor-pointer p-6 transition-colors duration-150 ${
        isSelected ? "outline-2 outline-[var(--accent)] -outline-offset-1" : ""
      }`}
    >
      {/* Compact view: icon, 20px label, status badge (icon + word), chevron, and ONE reason line */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <CategoryIcon
            className="h-5 w-5 shrink-0 text-[var(--muted)]"
            aria-hidden="true"
          />
          <h3 className="text-[1.25rem] leading-[1.4] font-semibold text-[var(--ink)]">
            {item.label}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={item.status} />
          <ChevronDown
            className={`h-5 w-5 text-[var(--muted)] transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="mt-2 max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--muted)]">
        {item.reason}
      </p>

      {/* Expanded details: quote, verified badge, edited badge, and actions */}
      {isExpanded ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-5 space-y-4 border-t border-[var(--hairline)] pt-4"
        >
          {item.source === "user_edit" ? (
            <div>
              <span className="inline-flex items-center rounded-[6px] border border-[var(--hairline)] bg-[var(--paper)] px-3 py-1 text-[0.875rem] font-medium text-[var(--clay)]">
                Edited by you
              </span>
            </div>
          ) : null}

          {item.status === "missing" ? (
            <div className="rounded-[6px] border border-dashed border-[var(--hairline)] bg-[var(--paper)] px-4 py-3 text-[1rem] text-[var(--muted)]">
              Not mentioned in the request.
            </div>
          ) : hasVerifiedQuote ? (
            <div className={`rounded-r-[6px] px-4 py-3 ${quoteStyleClass}`}>
              <blockquote className="text-[var(--ink)]">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <div className="mt-2 inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[var(--confirmed-fg)]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Quote verified</span>
              </div>
            </div>
          ) : (
            <div className="rounded-[6px] border border-dashed border-[var(--unclear-fg)]/40 bg-[var(--unclear-bg)] px-4 py-3 text-[1rem] text-[var(--unclear-fg)]">
              No verified quote in original text.
            </div>
          )}

          {editing ? (
            <div className="space-y-4 rounded-[8px] border border-[var(--hairline)] bg-[var(--paper)] p-4">
              <div>
                <label
                  htmlFor={`edit-label-${item.id}`}
                  className="block text-[1rem] font-medium text-[var(--ink)]"
                >
                  Label
                </label>
                <input
                  id={`edit-label-${item.id}`}
                  type="text"
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-3 py-2.5 text-[1.125rem] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor={`edit-value-${item.id}`}
                  className="block text-[1rem] font-medium text-[var(--ink)]"
                >
                  Brief value
                </label>
                <input
                  id={`edit-value-${item.id}`}
                  type="text"
                  value={draftValue}
                  placeholder="To be confirmed"
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-3 py-2.5 text-[1.125rem] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDraftLabel(item.label);
                    setDraftValue(item.value ?? "");
                    setEditing(false);
                  }}
                  className="btn-inline"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="btn-primary"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {hasVerifiedQuote ? (
              <button
                type="button"
                onClick={() => onShowInRequest(item.id)}
                className="btn-inline text-[var(--accent)]"
              >
                <Crosshair className="h-4 w-4" aria-hidden="true" />
                <span>Show in request</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              className="btn-inline"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </button>

            {item.status === "unclear" || item.status === "missing" ? (
              <button
                type="button"
                onClick={() => onToggleQuestion(item.id)}
                className={
                  isInQuestions
                    ? "btn-primary ml-auto"
                    : "btn-inline ml-auto"
                }
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                <span>{isInQuestions ? "In questions" : "Add to questions"}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
