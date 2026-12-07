import { ArrowDown, ArrowUp, ChevronDown, Copy } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NothingToReviewCard } from "../components/NothingToReviewCard";
import { PreCopyDialog } from "../components/PreCopyDialog";
import { StickyActionBar } from "../components/StickyActionBar";
import { formatQuestionsPlainText, formatQuestionsWhatsApp } from "../lib/copyFormats";
import type { ClientQuestion, Priority, ReviewItem } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const QUESTION_GROUPS: Array<{ priority: Priority; title: string }> = [
  { priority: "blocker", title: "Must answer first" },
  { priority: "important", title: "Good to know" },
  { priority: "nice", title: "Can wait" },
];

export function ToolQuestionsPage() {
  const {
    state,
    updateQuestionText,
    toggleQuestionIncluded,
    moveQuestion,
    selectItemInReview,
    showToast,
  } = useDraftStore();

  const navigate = useNavigate();
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"questions" | "preview">("questions");
  const [pendingCopy, setPendingCopy] = useState<{
    title: string;
    text: string;
    toastMessage: string;
  } | null>(null);

  const qTabRef = useRef<HTMLButtonElement | null>(null);
  const pTabRef = useRef<HTMLButtonElement | null>(null);

  if (!state.analysis) {
    return (
      <div className="px-4 sm:px-6">
        <NothingToReviewCard />
      </div>
    );
  }

  const { questions, items } = state.analysis;
  const itemById = new Map<string, ReviewItem>();
  for (const item of items) {
    itemById.set(item.id, item);
  }

  const confirmedCount = items.filter((i) => i.status === "confirmed").length;
  const unclearCount = items.filter((i) => i.status === "unclear").length;
  const missingCount = items.filter((i) => i.status === "missing").length;

  const whatsappPreview = formatQuestionsWhatsApp(questions);
  const plainPreview = formatQuestionsPlainText(questions);
  const includedCount = questions.filter((q) => q.included && q.text.trim().length > 0).length;

  const handleMobileTabKey = (e: React.KeyboardEvent, tab: "questions" | "preview") => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next = tab === "questions" ? "preview" : "questions";
      setMobileTab(next);
      if (next === "questions") qTabRef.current?.focus();
      else pTabRef.current?.focus();
    }
  };

  const renderQuestionRow = (question: ClientQuestion, indexInAll: number) => {
    const isExpanded = expandedQuestionId === question.id;
    const targetItem = itemById.get(question.resolvesItemId);
    const whyReason = targetItem?.reason ?? "Clarifies an unsettled requirement.";
    const fixesLabel = targetItem?.label ?? "Decision";

    return (
      <div
        key={question.id}
        className={`editorial-card p-6 transition-opacity ${
          question.included ? "" : "opacity-65"
        }`}
      >
        <div className="flex items-start gap-3">
          <input
            id={`q-check-${question.id}`}
            type="checkbox"
            checked={question.included}
            onChange={() => toggleQuestionIncluded(question.id)}
            aria-label={`Include question: ${question.text}`}
            className="mt-2 h-5 w-5 shrink-0 rounded-[4px] border-[var(--paper-line)] accent-[var(--confirmed-pill-bg)]"
          />

          <div className="min-w-0 flex-1 space-y-3">
            <label htmlFor={`q-text-${question.id}`} className="sr-only">
              Question text
            </label>
            <textarea
              id={`q-text-${question.id}`}
              value={question.text}
              onChange={(e) => updateQuestionText(question.id, e.target.value)}
              rows={2}
              className="w-full resize-y rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-4 py-2.5 text-[1.125rem] leading-[1.7] text-[var(--ink)] focus:border-[var(--emerald)] focus:bg-[var(--paper)] focus:outline-none"
            />

            <div>
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpandedQuestionId((prev) => (prev === question.id ? null : question.id))
                }
                className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-[1rem] font-semibold text-[var(--ink)] underline-offset-4 hover:text-[var(--confirmed-pill-bg)] hover:underline"
              >
                <span>{isExpanded ? "Hide details" : "Details"}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {isExpanded ? (
              <div className="space-y-3 border-t border-[var(--paper-line)] pt-4 text-[1rem] leading-[1.6]">
                <p className="max-w-[65ch] text-[var(--ink-muted)]">
                  <strong className="font-semibold text-[var(--ink)]">Why we ask:</strong>{" "}
                  {whyReason}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      selectItemInReview(question.resolvesItemId);
                      navigate("/tool/review");
                    }}
                    className="font-semibold text-[var(--ink)] underline decoration-[var(--emerald)] decoration-2 underline-offset-4 hover:text-[var(--confirmed-pill-bg)]"
                  >
                    Fixes: {fixesLabel}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={indexInAll === 0}
                      onClick={() => moveQuestion(question.id, "up")}
                      aria-label="Move question up"
                      className="btn-inline disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      <span>Up</span>
                    </button>
                    <button
                      type="button"
                      disabled={indexInAll === questions.length - 1}
                      onClick={() => moveQuestion(question.id, "down")}
                      aria-label="Move question down"
                      className="btn-inline disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      <span>Down</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  const questionsColumn = (
    <div className="space-y-12">
      {questions.length === 0 ? (
        <div className="editorial-card p-6">
          <p className="text-[1.125rem] text-[var(--ink-muted)]">
            No open questions right now.
          </p>
        </div>
      ) : (
        QUESTION_GROUPS.map((group) => {
          const groupRows = questions.filter((q) => q.priority === group.priority);
          if (groupRows.length === 0) return null;

          return (
            <section key={group.priority} aria-labelledby={`q-group-${group.priority}`} className="space-y-4">
              <div className="flex items-baseline justify-between gap-2 border-b border-[var(--page-line)] pb-2">
                <h2 id={`q-group-${group.priority}`} className="text-[var(--page-fg)]">
                  {group.title}
                </h2>
                <span className="text-[1rem] font-semibold tabular-nums text-[var(--page-muted)]">
                  {groupRows.length}
                </span>
              </div>

              <div className="space-y-4">
                {groupRows.map((q, idx) => (
                  <Fragment key={q.id}>
                    {idx > 0 && idx % 5 === 0 ? (
                      <hr className="border-[var(--page-line)]" />
                    ) : null}
                    {renderQuestionRow(
                      q,
                      questions.findIndex((item) => item.id === q.id)
                    )}
                  </Fragment>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );

  const previewColumn = (
    <aside aria-labelledby="message-preview-heading" className="editorial-card p-6 space-y-5 lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="message-preview-heading" className="text-[var(--ink)]">
          Message preview
        </h2>
        <span className="text-[1rem] font-medium tabular-nums text-[var(--ink-muted)]">
          {includedCount} selected
        </span>
      </div>

      <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-5">
        {whatsappPreview ? (
          <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--confirmed-hl)] p-4 text-[1.125rem] leading-[1.7] text-[var(--ink)] whitespace-pre-wrap break-words">
            {whatsappPreview}
          </div>
        ) : (
          <p className="text-[1rem] text-[var(--ink-muted)]">
            Select at least one question to preview the message.
          </p>
        )}
      </div>

      {plainPreview ? (
        <div>
          <button
            type="button"
            onClick={() =>
              setPendingCopy({
                title: "Copy numbered questions?",
                text: plainPreview,
                toastMessage: "Questions copied",
              })
            }
            className="btn-inline"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copy numbered list</span>
          </button>
        </div>
      ) : null}
    </aside>
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1100px] flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <header className="space-y-2">
          <h1 className="text-[var(--page-fg)]">Questions for the client</h1>
          <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--page-muted)]">
            Pick the questions you want to ask before sending a quote.
          </p>
        </header>

        <div
          role="tablist"
          aria-label="Questions view"
          className="inline-flex rounded-[8px] border border-[var(--page-line)] bg-[var(--page-panel)] p-1 lg:hidden"
        >
          <button
            ref={qTabRef}
            id="mob-tab-questions"
            role="tab"
            type="button"
            aria-selected={mobileTab === "questions"}
            aria-controls="mob-panel-questions"
            tabIndex={mobileTab === "questions" ? 0 : -1}
            onClick={() => setMobileTab("questions")}
            onKeyDown={(e) => handleMobileTabKey(e, "questions")}
            className={`min-h-[3rem] rounded-[6px] px-5 text-[1rem] font-semibold transition-colors ${
              mobileTab === "questions"
                ? "bg-[var(--paper)] text-[var(--ink)] underline decoration-[var(--emerald)] decoration-2 underline-offset-4"
                : "text-[var(--page-muted)] hover:text-[var(--page-fg)]"
            }`}
          >
            Questions
          </button>
          <button
            ref={pTabRef}
            id="mob-tab-preview"
            role="tab"
            type="button"
            aria-selected={mobileTab === "preview"}
            aria-controls="mob-panel-preview"
            tabIndex={mobileTab === "preview" ? 0 : -1}
            onClick={() => setMobileTab("preview")}
            onKeyDown={(e) => handleMobileTabKey(e, "preview")}
            className={`min-h-[3rem] rounded-[6px] px-5 text-[1rem] font-semibold transition-colors ${
              mobileTab === "preview"
                ? "bg-[var(--paper)] text-[var(--ink)] underline decoration-[var(--emerald)] decoration-2 underline-offset-4"
                : "text-[var(--page-muted)] hover:text-[var(--page-fg)]"
            }`}
          >
            Message preview
          </button>
        </div>

        <div className="lg:hidden">
          {mobileTab === "questions" ? (
            <div id="mob-panel-questions" role="tabpanel" aria-labelledby="mob-tab-questions">
              {questionsColumn}
            </div>
          ) : (
            <div id="mob-panel-preview" role="tabpanel" aria-labelledby="mob-tab-preview">
              {previewColumn}
            </div>
          )}
        </div>

        <div className="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-7">{questionsColumn}</div>
          <div className="lg:col-span-5">{previewColumn}</div>
        </div>
      </div>

      <StickyActionBar
        secondaryLabel="Back"
        onSecondaryClick={() => navigate("/tool/brief")}
        primaryLabel="Copy for WhatsApp"
        primaryDisabled={!whatsappPreview}
        onPrimaryClick={() =>
          setPendingCopy({
            title: "Copy WhatsApp message?",
            text: whatsappPreview,
            toastMessage: "WhatsApp message copied",
          })
        }
      />

      <PreCopyDialog
        open={Boolean(pendingCopy)}
        title={pendingCopy?.title ?? "Ready to copy?"}
        confirmedCount={confirmedCount}
        unclearCount={unclearCount}
        missingCount={missingCount}
        onCancel={() => setPendingCopy(null)}
        onConfirmCopy={async () => {
          if (!pendingCopy) return;
          await navigator.clipboard.writeText(pendingCopy.text);
          showToast(pendingCopy.toastMessage);
          setPendingCopy(null);
        }}
      />
    </div>
  );
}
