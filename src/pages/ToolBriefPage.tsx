import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BriefTab } from "../components/BriefTab";
import { ChecklistTab } from "../components/ChecklistTab";
import { NothingToReviewCard } from "../components/NothingToReviewCard";
import { PreCopyDialog } from "../components/PreCopyDialog";
import { StickyActionBar } from "../components/StickyActionBar";
import { useDraftStore } from "../store/draftStore";

export function ToolBriefPage() {
  const {
    state,
    updateReviewItem,
    toggleChecklistEntry,
    updateChecklistEntry,
    deleteChecklistEntry,
    addChecklistEntry,
    setActiveTab,
    showToast,
  } = useDraftStore();

  const navigate = useNavigate();
  const [pendingCopy, setPendingCopy] = useState<{
    title: string;
    text: string;
    toastMessage: string;
  } | null>(null);

  const briefTabRef = useRef<HTMLButtonElement | null>(null);
  const checklistTabRef = useRef<HTMLButtonElement | null>(null);

  if (!state.analysis) {
    return (
      <div className="px-4 sm:px-6">
        <NothingToReviewCard />
      </div>
    );
  }

  const activeStepTab: "brief" | "checklist" =
    state.activeTab === "checklist" ? "checklist" : "brief";

  const confirmedCount = state.analysis.items.filter((i) => i.status === "confirmed").length;
  const unclearCount = state.analysis.items.filter((i) => i.status === "unclear").length;
  const missingCount = state.analysis.items.filter((i) => i.status === "missing").length;

  const handleTabKeyDown = (e: React.KeyboardEvent, tab: "brief" | "checklist") => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next = tab === "brief" ? "checklist" : "brief";
      setActiveTab(next);
      if (next === "brief") briefTabRef.current?.focus();
      else checklistTabRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1100px] flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <header className="space-y-2">
          <h1 className="text-[var(--page-fg)]">Build the draft brief</h1>
          <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--page-muted)]">
            Review every confirmed detail and deliverables checklist before sending.
          </p>
        </header>

        <div
          role="tablist"
          aria-label="Brief sections"
          className="inline-flex rounded-[8px] border border-[var(--page-line)] bg-[var(--page-panel)] p-1"
        >
          <button
            ref={briefTabRef}
            id="step3-tab-brief"
            role="tab"
            type="button"
            aria-selected={activeStepTab === "brief"}
            aria-controls="step3-panel-brief"
            tabIndex={activeStepTab === "brief" ? 0 : -1}
            onClick={() => setActiveTab("brief")}
            onKeyDown={(e) => handleTabKeyDown(e, "brief")}
            className={`min-h-[3rem] rounded-[6px] px-6 text-[1.0625rem] font-semibold transition-colors ${
              activeStepTab === "brief"
                ? "bg-[var(--paper)] text-[var(--ink)] underline decoration-[var(--emerald)] decoration-2 underline-offset-4"
                : "text-[var(--page-muted)] hover:text-[var(--page-fg)]"
            }`}
          >
            Brief
          </button>

          <button
            ref={checklistTabRef}
            id="step3-tab-checklist"
            role="tab"
            type="button"
            aria-selected={activeStepTab === "checklist"}
            aria-controls="step3-panel-checklist"
            tabIndex={activeStepTab === "checklist" ? 0 : -1}
            onClick={() => setActiveTab("checklist")}
            onKeyDown={(e) => handleTabKeyDown(e, "checklist")}
            className={`min-h-[3rem] rounded-[6px] px-6 text-[1.0625rem] font-semibold transition-colors ${
              activeStepTab === "checklist"
                ? "bg-[var(--paper)] text-[var(--ink)] underline decoration-[var(--emerald)] decoration-2 underline-offset-4"
                : "text-[var(--page-muted)] hover:text-[var(--page-fg)]"
            }`}
          >
            Checklist
          </button>
        </div>

        <div
          id="step3-panel-brief"
          role="tabpanel"
          aria-labelledby="step3-tab-brief"
          hidden={activeStepTab !== "brief"}
        >
          {activeStepTab === "brief" ? (
            <BriefTab
              items={state.analysis.items}
              onUpdateItem={updateReviewItem}
              onRequestCopy={(title, text, toastMessage) =>
                setPendingCopy({ title, text, toastMessage })
              }
            />
          ) : null}
        </div>

        <div
          id="step3-panel-checklist"
          role="tabpanel"
          aria-labelledby="step3-tab-checklist"
          hidden={activeStepTab !== "checklist"}
        >
          {activeStepTab === "checklist" ? (
            <ChecklistTab
              entries={state.checklist}
              onToggleEntry={toggleChecklistEntry}
              onUpdateEntry={updateChecklistEntry}
              onDeleteEntry={deleteChecklistEntry}
              onAddEntry={addChecklistEntry}
              onRequestCopy={(title, text, toastMessage) =>
                setPendingCopy({ title, text, toastMessage })
              }
            />
          ) : null}
        </div>
      </div>

      <StickyActionBar
        secondaryLabel="Back"
        onSecondaryClick={() => navigate("/tool/review")}
        primaryLabel="Next: Questions"
        onPrimaryClick={() => navigate("/tool/questions")}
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
