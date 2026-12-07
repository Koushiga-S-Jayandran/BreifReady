import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Table2,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnnotatedText } from "../components/AnnotatedText";
import { NothingToReviewCard } from "../components/NothingToReviewCard";
import { ReadinessMeter } from "../components/ReadinessMeter";
import { ReviewCard } from "../components/ReviewCard";
import { StatusHelpPopover } from "../components/StatusHelpPopover";
import { StickyActionBar } from "../components/StickyActionBar";
import { ConnectorLines, type ConnectorPair } from "../components/visuals/ConnectorLines";
import type { FilterStatus, ReviewItem } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const INITIAL_GROUP_LIMIT = 6;

export function ToolReviewPage() {
  const {
    state,
    setFilterStatus,
    selectItemInRequest,
    selectItemInReview,
    updateReviewItem,
    toggleQuestionForItem,
    addVagueTermQuestion,
  } = useDraftStore();

  const navigate = useNavigate();
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [mobileMessageExpanded, setMobileMessageExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const gridWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!state.activeItemId || state.focusCardToken === 0) return;
    setExpandedCardId(state.activeItemId);

    const el = cardRefs.current.get(state.activeItemId);
    if (!el) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "nearest",
    });
    el.focus({ preventScroll: true });
  }, [state.activeItemId, state.focusCardToken]);

  if (!state.analysis) {
    return (
      <div className="px-4 sm:px-6">
        <NothingToReviewCard />
      </div>
    );
  }

  const { items, originalText, vagueTerms, questions } = state.analysis;
  const confirmedItems = items.filter((i) => i.status === "confirmed");
  const unclearItems = items.filter((i) => i.status === "unclear");
  const missingItems = items.filter((i) => i.status === "missing");

  const includedQuestionIds = new Set(
    questions.filter((q) => q.included).map((q) => q.resolvesItemId)
  );

  const toggleFilter = (target: Exclude<FilterStatus, "all">) => {
    setFilterStatus(state.filterStatus === target ? "all" : target);
  };

  const setCardRef = (id: string) => (el: HTMLElement | null) => {
    if (el) cardRefs.current.set(id, el);
    else cardRefs.current.delete(id);
  };

  const handleToggleCard = (itemId: string) => {
    setExpandedCardId((prev) => (prev === itemId ? null : itemId));
  };

  const handleShowInRequest = (itemId: string) => {
    setMobileMessageExpanded(true);
    selectItemInRequest(itemId);
  };

  const groups: Array<{
    id: "confirmed" | "unclear" | "missing";
    title: string;
    list: ReviewItem[];
  }> = [
    { id: "confirmed", title: "Settled", list: confirmedItems },
    { id: "unclear", title: "Needs clarity", list: unclearItems },
    { id: "missing", title: "Not mentioned", list: missingItems },
  ].filter((g) => state.filterStatus === "all" || state.filterStatus === g.id) as Array<{
    id: "confirmed" | "unclear" | "missing";
    title: string;
    list: ReviewItem[];
  }>;

  const connectorPairs = useMemo<ConnectorPair[]>(() => {
    const pairs: ConnectorPair[] = [];
    for (const group of groups) {
      if (group.id === "missing") continue;
      const isGroupExpanded = Boolean(expandedGroups[group.id]);
      const visibleCards = isGroupExpanded
        ? group.list
        : group.list.slice(0, INITIAL_GROUP_LIMIT);

      for (const item of visibleCards) {
        if (!item.quoteVerified) continue;
        const isConfirmed = item.status === "confirmed";
        pairs.push({
          id: `review-${item.id}`,
          color: isConfirmed ? "#3FBF8F" : "#F2B544",
          glowColor: isConfirmed ? "rgba(63, 191, 143, 0.5)" : "rgba(242, 181, 68, 0.5)",
          fromSelector: `[data-item-id="${item.id}"]`,
          toSelector: `[data-card-id="${item.id}"]`,
          mode: "horizontal-columns",
        });
      }
    }
    return pairs;
  }, [groups, expandedGroups]);

  const connectorRefreshKey = `${state.filterStatus}-${expandedCardId ?? ""}-${
    state.activeItemId ?? ""
  }-${JSON.stringify(expandedGroups)}-${items.length}`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1100px] flex-1 space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        {/* Top header + intro + ? popover + Evidence link */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-[var(--page-fg)]">Review what the client said</h1>
            <p className="max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--page-muted)]">
              Click any card to read its verified quote or mark it for follow-up.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/tool/evidence" className="btn-inline-on-page">
              <Table2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Evidence ledger</span>
            </Link>
            <StatusHelpPopover />
          </div>
        </div>

        {/* Summary row: three big filter numbers + readiness bar */}
        <section aria-label="Review summary" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => toggleFilter("confirmed")}
              aria-pressed={state.filterStatus === "confirmed"}
              className={`editorial-card flex items-center justify-between p-6 text-left transition-colors ${
                state.filterStatus === "confirmed"
                  ? "outline-2 outline-[var(--emerald)] -outline-offset-1"
                  : "hover:border-[var(--emerald)]"
              }`}
            >
              <div>
                <span className="block text-[2rem] leading-[1.1] font-semibold tabular-nums text-[var(--confirmed-pill-bg)]">
                  {confirmedItems.length}
                </span>
                <span className="mt-1 block text-[1rem] font-semibold text-[var(--ink)]">
                  Confirmed
                </span>
              </div>
              <CheckCircle2
                className="h-7 w-7 shrink-0 text-[var(--confirmed-pill-bg)]"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => toggleFilter("unclear")}
              aria-pressed={state.filterStatus === "unclear"}
              className={`editorial-card flex items-center justify-between p-6 text-left transition-colors ${
                state.filterStatus === "unclear"
                  ? "outline-2 outline-[var(--emerald)] -outline-offset-1"
                  : "hover:border-[var(--emerald)]"
              }`}
            >
              <div>
                <span className="block text-[2rem] leading-[1.1] font-semibold tabular-nums text-[var(--ink)]">
                  {unclearItems.length}
                </span>
                <span className="mt-1 block text-[1rem] font-semibold text-[var(--ink)]">
                  Unclear
                </span>
              </div>
              <AlertTriangle
                className="h-7 w-7 shrink-0 text-[var(--unclear-pill-bg)]"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => toggleFilter("missing")}
              aria-pressed={state.filterStatus === "missing"}
              className={`editorial-card flex items-center justify-between p-6 text-left transition-colors ${
                state.filterStatus === "missing"
                  ? "outline-2 outline-[var(--emerald)] -outline-offset-1"
                  : "hover:border-[var(--emerald)]"
              }`}
            >
              <div>
                <span className="block text-[2rem] leading-[1.1] font-semibold tabular-nums text-[var(--missing-tint-fg)]">
                  {missingItems.length}
                </span>
                <span className="mt-1 block text-[1rem] font-semibold text-[var(--ink)]">
                  Missing
                </span>
              </div>
              <HelpCircle
                className="h-7 w-7 shrink-0 text-[var(--missing-tint-fg)]"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <ReadinessMeter items={items} onResolveItem={selectItemInReview} />
            </div>
            {state.filterStatus !== "all" ? (
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className="btn-inline-on-page"
              >
                Show all ({items.length})
              </button>
            ) : null}
          </div>
        </section>

        {/* Two columns on desktop (40% message, 60% cards); stacked on mobile */}
        <div
          ref={gridWrapRef}
          className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
        >
          <ConnectorLines
            containerRef={gridWrapRef}
            pairs={connectorPairs}
            refreshKey={connectorRefreshKey}
          />

          {/* Left 40% (5/12): Client message with highlights */}
          <div className="stacked-paper lg:sticky lg:top-6 lg:col-span-5">
            <section
              aria-labelledby="review-message-heading"
              className="editorial-card stacked-paper-front p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="review-message-heading" className="card-kicker">
                  Client message
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileMessageExpanded((prev) => !prev)}
                  aria-expanded={mobileMessageExpanded}
                  className="btn-inline lg:hidden"
                >
                  <span>{mobileMessageExpanded ? "Collapse" : "Show full message"}</span>
                  {mobileMessageExpanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {!mobileMessageExpanded ? (
                <p className="mt-4 line-clamp-3 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 text-[1.125rem] leading-[1.7] text-[var(--ink)] lg:hidden">
                  {originalText}
                </p>
              ) : null}

              <div className={`mt-4 ${mobileMessageExpanded ? "block" : "hidden lg:block"}`}>
                <AnnotatedText
                  originalText={originalText}
                  items={items}
                  vagueTerms={vagueTerms}
                  activeItemId={state.activeItemId}
                  pulseRequestToken={state.pulseRequestToken}
                  onSelectItemInReview={(id) => {
                    selectItemInReview(id);
                  }}
                  onAskAboutVagueTerm={addVagueTermQuestion}
                />
              </div>
            </section>
          </div>

          {/* Right 60% (7/12): Grouped review cards */}
          <div className="space-y-12 lg:col-span-7">
            {groups.map((group) => {
              if (group.list.length === 0) return null;
              const isGroupExpanded = Boolean(expandedGroups[group.id]);
              const visibleCards = isGroupExpanded
                ? group.list
                : group.list.slice(0, INITIAL_GROUP_LIMIT);
              const hiddenCount = group.list.length - visibleCards.length;

              return (
                <section key={group.id} aria-labelledby={`group-${group.id}`} className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2 border-b border-[var(--page-line)] pb-2">
                    <h2 id={`group-${group.id}`} className="text-[var(--page-fg)]">
                      {group.title}
                    </h2>
                    <span className="text-[1rem] font-semibold tabular-nums text-[var(--page-muted)]">
                      {group.list.length}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {visibleCards.map((item, idx) => (
                      <Fragment key={item.id}>
                        {idx > 0 && idx % 5 === 0 ? (
                          <hr className="border-[var(--page-line)]" />
                        ) : null}
                        <ReviewCard
                          item={item}
                          isExpanded={expandedCardId === item.id}
                          isSelected={
                            expandedCardId === item.id || state.activeItemId === item.id
                          }
                          isInQuestions={includedQuestionIds.has(item.id)}
                          onToggleExpand={handleToggleCard}
                          onShowInRequest={handleShowInRequest}
                          onUpdateItem={updateReviewItem}
                          onToggleQuestion={toggleQuestionForItem}
                          cardRef={setCardRef(item.id)}
                        />
                      </Fragment>
                    ))}
                  </div>

                  {hiddenCount > 0 ? (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroups((prev) => ({ ...prev, [group.id]: true }))
                        }
                        className="btn-inline-on-page"
                      >
                        Show {hiddenCount} more
                      </button>
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        </div>
      </div>

      <StickyActionBar
        secondaryLabel="Back"
        onSecondaryClick={() => navigate("/tool/paste")}
        primaryLabel="Next: Build the brief"
        onPrimaryClick={() => navigate("/tool/brief")}
      />
    </div>
  );
}
