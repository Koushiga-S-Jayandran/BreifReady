import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NothingToReviewCard } from "../components/NothingToReviewCard";
import { PreCopyDialog } from "../components/PreCopyDialog";
import { StickyActionBar } from "../components/StickyActionBar";
import { formatQuestionsPlainText, formatQuestionsWhatsApp } from "../lib/copyFormats";
import type { ClientQuestion, ReviewItem } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

type QuestionVisualGroup = "blocker" | "important" | "nice" | "custom";

const QUESTION_GROUPS: Array<{ key: QuestionVisualGroup; title: string }> = [
  { key: "blocker", title: "Must answer first" },
  { key: "important", title: "Good to know" },
  { key: "nice", title: "Can wait" },
  { key: "custom", title: "Added by you" },
];

function getQuestionGroup(q: ClientQuestion): QuestionVisualGroup {
  return q.section === "custom" ? "custom" : q.priority;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface IconButtonProps {
  label: string;
  tooltip: string;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  children: React.ReactNode;
}

function IconActionButton({
  label,
  tooltip,
  onClick,
  disabled = false,
  destructive = false,
  children,
}: IconButtonProps) {
  return (
    <span className="group/tip relative inline-flex">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={label}
        title={tooltip}
        className={`inline-flex min-h-[2.5rem] min-w-[2.5rem] items-center justify-center rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35 ${
          destructive
            ? "text-[var(--ink-muted)] hover:border-[var(--missing-pill-bg)] hover:bg-[var(--missing-tint)] hover:text-[var(--missing-tint-fg)]"
            : "text-[var(--ink)] hover:border-[var(--emerald)] hover:bg-[var(--paper-2)]"
        }`}
      >
        {children}
      </button>
      {!disabled ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full right-0 z-30 mb-1.5 hidden whitespace-nowrap rounded-[6px] border border-[var(--paper-line)] bg-[var(--bg-deep)] px-2.5 py-1 text-[0.875rem] font-medium text-[var(--on-dark)] shadow-sm sm:group-hover/tip:block sm:group-focus-within/tip:block"
        >
          {tooltip}
        </span>
      ) : null}
    </span>
  );
}

export function ToolQuestionsPage() {
  const {
    state,
    addQuestion,
    updateQuestionText,
    deleteQuestion,
    toggleQuestionIncluded,
    moveQuestion,
    reorderQuestion,
    selectItemInReview,
    showToast,
  } = useDraftStore();

  const navigate = useNavigate();
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const [mobileTab, setMobileTab] = useState<"questions" | "preview">("questions");
  const [pendingCopy, setPendingCopy] = useState<{
    title: string;
    text: string;
    toastMessage: string;
  } | null>(null);

  const qTabRef = useRef<HTMLButtonElement | null>(null);
  const pTabRef = useRef<HTMLButtonElement | null>(null);
  const editInputRef = useRef<HTMLTextAreaElement | null>(null);
  const addInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
    }
  }, [editingId]);

  useEffect(() => {
    if (isAdding) {
      addInputRef.current?.focus();
    }
  }, [isAdding]);

  const rawQuestions = state.analysis?.questions ?? [];
  const visualQuestions = useMemo(
    () =>
      QUESTION_GROUPS.flatMap((group) =>
        rawQuestions.filter((q) => getQuestionGroup(q) === group.key)
      ),
    [rawQuestions]
  );

  if (!state.analysis) {
    return (
      <div className="px-4 sm:px-6">
        <NothingToReviewCard />
      </div>
    );
  }

  const { items } = state.analysis;
  const itemById = new Map<string, ReviewItem>();
  for (const item of items) {
    itemById.set(item.id, item);
  }

  const confirmedCount = items.filter((i) => i.status === "confirmed").length;
  const unclearCount = items.filter((i) => i.status === "unclear").length;
  const missingCount = items.filter((i) => i.status === "missing").length;

  const whatsappPreview = formatQuestionsWhatsApp(visualQuestions);
  const plainPreview = formatQuestionsPlainText(visualQuestions);
  const includedCount = visualQuestions.filter(
    (q) => q.included && q.text.trim().length > 0
  ).length;

  const handleMobileTabKey = (e: React.KeyboardEvent, tab: "questions" | "preview") => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next = tab === "questions" ? "preview" : "questions";
      setMobileTab(next);
      if (next === "questions") qTabRef.current?.focus();
      else pTabRef.current?.focus();
    }
  };

  const startEditing = (question: ClientQuestion) => {
    setEditingId(question.id);
    setEditDraft(question.text);
    setEditError(null);
  };

  const handleSaveEdit = (questionId: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed) {
      setEditError("Please enter a question before saving.");
      editInputRef.current?.focus();
      return;
    }
    updateQuestionText(questionId, trimmed);
    setEditingId(null);
    setEditDraft("");
    setEditError(null);
    showToast("Question updated");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft("");
    setEditError(null);
  };

  const handleDelete = (questionId: string) => {
    if (editingId === questionId) {
      handleCancelEdit();
    }
    if (expandedQuestionId === questionId) {
      setExpandedQuestionId(null);
    }
    deleteQuestion(questionId);
  };

  const openAddForm = () => {
    setIsAdding(true);
    setNewQuestionText("");
    setAddError(null);
  };

  const handleAddQuestion = () => {
    const trimmed = newQuestionText.trim();
    if (!trimmed) {
      setAddError("Please write a question before adding.");
      addInputRef.current?.focus();
      return;
    }
    addQuestion(trimmed);
    setIsAdding(false);
    setNewQuestionText("");
    setAddError(null);
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
    setNewQuestionText("");
    setAddError(null);
  };

  const handleCopyAllQuestions = async () => {
    if (!plainPreview) return;
    const ok = await copyTextSafe(plainPreview);
    if (ok) {
      showToast("All included questions copied");
    }
  };

  const renderQuestionRow = (question: ClientQuestion, visualIdx: number) => {
    const isExpanded = expandedQuestionId === question.id;
    const isEditing = editingId === question.id;
    const isUserAdded = question.source === "user_added";
    const targetItem = question.resolvesItemId ? itemById.get(question.resolvesItemId) : undefined;
    const whyReason = targetItem?.reason ?? "Clarifies an unsettled requirement.";
    const fixesLabel = targetItem?.label ?? "Decision";
    const isBeingDragged = draggedId === question.id;
    const isDragTarget = dragOverId === question.id && draggedId !== question.id;

    return (
      <div
        key={question.id}
        draggable={!isEditing}
        onDragStart={(e) => {
          if (isEditing) {
            e.preventDefault();
            return;
          }
          setDraggedId(question.id);
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", question.id);
        }}
        onDragOver={(e) => {
          if (!draggedId || draggedId === question.id) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (dragOverId !== question.id) {
            setDragOverId(question.id);
          }
        }}
        onDragLeave={() => {
          if (dragOverId === question.id) {
            setDragOverId(null);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          const sourceId = draggedId || e.dataTransfer.getData("text/plain");
          if (sourceId && sourceId !== question.id) {
            reorderQuestion(sourceId, question.id);
          }
          setDraggedId(null);
          setDragOverId(null);
        }}
        onDragEnd={() => {
          setDraggedId(null);
          setDragOverId(null);
        }}
        className={`editorial-card question-card-enter p-5 transition-all duration-150 sm:p-6 ${
          question.included ? "" : "opacity-65"
        } ${isBeingDragged ? "opacity-50" : ""} ${
          isDragTarget ? "outline-2 outline-[var(--emerald)] -outline-offset-1" : ""
        }`}
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          <button
            type="button"
            aria-label={`Reorder question ${visualIdx + 1}: ${question.text}. Drag or use Up and Down arrow keys.`}
            title="Drag or press Up/Down arrows to reorder"
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                moveQuestion(question.id, "up");
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                moveQuestion(question.id, "down");
              }
            }}
            className="mt-0.5 inline-flex h-9 w-7 shrink-0 cursor-grab items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink)] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>

          <input
            id={`q-check-${question.id}`}
            type="checkbox"
            checked={question.included}
            onChange={() => toggleQuestionIncluded(question.id)}
            aria-label={`Include question: ${question.text}`}
            className="mt-2 h-5 w-5 shrink-0 rounded-[4px] border-[var(--paper-line)] accent-[var(--confirmed-pill-bg)]"
          />

          <div className="min-w-0 flex-1 space-y-3">
            {isUserAdded ? (
              <div>
                <span className="inline-flex items-center rounded-[6px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-2.5 py-0.5 text-[0.875rem] font-medium text-[var(--ink)]">
                  Added by you
                </span>
              </div>
            ) : null}

            {isEditing ? (
              <div className="space-y-2.5">
                <label htmlFor={`q-edit-${question.id}`} className="sr-only">
                  Edit question text
                </label>
                <textarea
                  ref={editInputRef}
                  id={`q-edit-${question.id}`}
                  value={editDraft}
                  onChange={(e) => {
                    setEditDraft(e.target.value);
                    if (editError && e.target.value.trim()) {
                      setEditError(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveEdit(question.id);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      handleCancelEdit();
                    }
                  }}
                  rows={2}
                  aria-invalid={Boolean(editError)}
                  aria-describedby={editError ? `q-edit-err-${question.id}` : undefined}
                  className="w-full resize-y rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-4 py-2.5 text-[1.125rem] leading-[1.6] text-[var(--ink)] focus:border-[var(--emerald)] focus:bg-[var(--paper)] focus:outline-none"
                />
                {editError ? (
                  <p
                    id={`q-edit-err-${question.id}`}
                    role="alert"
                    className="missing-box inline-block px-3 py-1 text-[0.875rem] font-medium"
                  >
                    {editError}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(question.id)}
                    className="btn-primary min-h-[2.75rem] px-4 py-1.5 text-[0.9375rem]"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="btn-inline"
                  >
                    <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[1.125rem] leading-[1.65] text-[var(--ink)] break-words">
                {question.text}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div>
                {targetItem ? (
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
                ) : null}
              </div>

              <div className="ml-auto flex items-center gap-1.5">
                <IconActionButton
                  label={`Move question ${visualIdx + 1} up`}
                  tooltip="Move up"
                  disabled={visualIdx === 0}
                  onClick={() => moveQuestion(question.id, "up")}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </IconActionButton>
                <IconActionButton
                  label={`Move question ${visualIdx + 1} down`}
                  tooltip="Move down"
                  disabled={visualIdx === visualQuestions.length - 1}
                  onClick={() => moveQuestion(question.id, "down")}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </IconActionButton>
                {!isEditing ? (
                  <IconActionButton
                    label={`Edit question: ${question.text}`}
                    tooltip="Edit question"
                    onClick={() => startEditing(question)}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </IconActionButton>
                ) : null}
                <IconActionButton
                  label={`Delete question: ${question.text}`}
                  tooltip="Delete question"
                  destructive
                  onClick={() => handleDelete(question.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconActionButton>
              </div>
            </div>

            {isExpanded && targetItem ? (
              <div className="space-y-3 border-t border-[var(--paper-line)] pt-4 text-[1rem] leading-[1.6]">
                <p className="max-w-[65ch] text-[var(--ink-muted)]">
                  <strong className="font-semibold text-[var(--ink)]">Why we ask:</strong>{" "}
                  {whyReason}
                </p>

                <div>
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
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  const addQuestionForm = (
    <div className="editorial-card question-card-enter p-6 space-y-3">
      <label htmlFor="new-question-input" className="block text-[1rem] font-semibold text-[var(--ink)]">
        New follow-up question
      </label>
      <textarea
        ref={addInputRef}
        id="new-question-input"
        value={newQuestionText}
        onChange={(e) => {
          setNewQuestionText(e.target.value);
          if (addError && e.target.value.trim()) {
            setAddError(null);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleAddQuestion();
          } else if (e.key === "Escape") {
            e.preventDefault();
            handleCancelAdd();
          }
        }}
        placeholder="Write a question to ask the client…"
        rows={2}
        aria-invalid={Boolean(addError)}
        aria-describedby={addError ? "new-question-error" : undefined}
        className="w-full resize-y rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] px-4 py-2.5 text-[1.125rem] leading-[1.6] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--emerald)] focus:bg-[var(--paper)] focus:outline-none"
      />
      {addError ? (
        <p
          id="new-question-error"
          role="alert"
          className="missing-box inline-block px-3 py-1 text-[0.875rem] font-medium"
        >
          {addError}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handleAddQuestion}
          className="btn-primary min-h-[2.75rem] px-5 py-1.5 text-[1rem]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add</span>
        </button>
        <button
          type="button"
          onClick={handleCancelAdd}
          className="btn-inline"
        >
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );

  const questionsColumn = (
    <div className="space-y-10">
      {visualQuestions.length === 0 ? (
        <div className="editorial-card question-card-enter p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-[1.25rem] font-semibold text-[var(--ink)]">
              No follow-up questions yet
            </h2>
            <p className="text-[1rem] leading-[1.6] text-[var(--ink-muted)]">
              All questions have been removed. Add a new question to send to the client.
            </p>
          </div>
          {!isAdding ? (
            <div>
              <button
                type="button"
                onClick={openAddForm}
                className="btn-primary"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add question</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        QUESTION_GROUPS.map((group) => {
          const groupRows = visualQuestions.filter((q) => getQuestionGroup(q) === group.key);
          if (groupRows.length === 0) return null;

          return (
            <section
              key={group.key}
              aria-labelledby={`q-group-${group.key}`}
              className="space-y-4"
            >
              <div className="flex items-baseline justify-between gap-2 border-b border-[var(--page-line)] pb-2">
                <h2 id={`q-group-${group.key}`} className="text-[var(--page-fg)]">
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
                      visualQuestions.findIndex((item) => item.id === q.id)
                    )}
                  </Fragment>
                ))}
              </div>
            </section>
          );
        })
      )}

      {isAdding ? (
        addQuestionForm
      ) : visualQuestions.length > 0 ? (
        <div>
          <button
            type="button"
            onClick={openAddForm}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add question</span>
          </button>
        </div>
      ) : null}
    </div>
  );

  const previewColumn = (
    <aside
      aria-labelledby="message-preview-heading"
      className="editorial-card p-6 space-y-5 lg:sticky lg:top-6"
    >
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
            onClick={() => void handleCopyAllQuestions()}
            className="btn-inline"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Copy all questions</span>
          </button>
        </div>
      ) : null}
    </aside>
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1100px] flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-[var(--page-fg)]">Questions for the client</h1>
            <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--page-muted)]">
              Pick the questions you want to ask before sending a quote.
            </p>
          </div>

          <button
            type="button"
            disabled={!plainPreview}
            onClick={() => void handleCopyAllQuestions()}
            className="btn-secondary-on-page disabled:opacity-45"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Copy all questions</span>
          </button>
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
          const ok = await copyTextSafe(pendingCopy.text);
          if (ok) {
            showToast(pendingCopy.toastMessage);
          }
          setPendingCopy(null);
        }}
      />
    </div>
  );
}
