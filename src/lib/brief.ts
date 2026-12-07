import type { ChecklistEntry, ReviewItem, Source, Status } from "./types";

export interface BriefRow {
  itemId: string;
  label: string;
  value: string;
  isToBeConfirmed: boolean;
  status: Status;
  source: Source;
  quote: string | null;
  quoteVerified: boolean;
}

export interface BriefSection {
  id: string;
  title: string;
  rows: BriefRow[];
}

const SECTION_DECISION_MAP: Array<{ id: string; title: string; decisionIds: string[]; extraCategories: ReviewItem["category"][] }> = [
  {
    id: "project-summary",
    title: "Project summary",
    decisionIds: ["decision-project-type", "decision-platform-tech"],
    extraCategories: [],
  },
  {
    id: "deliverables",
    title: "Deliverables",
    decisionIds: ["decision-pages-screens"],
    extraCategories: ["deliverable"],
  },
  {
    id: "features",
    title: "Features",
    decisionIds: ["decision-core-features"],
    extraCategories: ["feature"],
  },
  {
    id: "constraints",
    title: "Constraints",
    decisionIds: ["decision-budget", "decision-revision-rounds"],
    extraCategories: ["constraint"],
  },
  {
    id: "dates-deadlines",
    title: "Dates and deadlines",
    decisionIds: ["decision-deadline"],
    extraCategories: ["date"],
  },
  {
    id: "responsibilities",
    title: "Responsibilities",
    decisionIds: ["decision-content-provider", "decision-hosting-domain", "decision-approver"],
    extraCategories: ["responsibility"],
  },
  {
    id: "open-decisions",
    title: "Open decisions",
    decisionIds: ["decision-design-direction", "decision-definition-of-done"],
    extraCategories: [],
  },
];

function toBriefRow(item: ReviewItem): BriefRow {
  const hasRealUserEdit = item.source === "user_edit" && Boolean(item.value && item.value.trim() && item.value.trim() !== "To be confirmed");
  const isConfirmedFromClient = item.status === "confirmed" && item.source !== "user_edit";

  if (isConfirmedFromClient) {
    const displayValue = item.value ?? item.quote ?? "To be confirmed";
    return {
      itemId: item.id,
      label: item.label,
      value: displayValue,
      isToBeConfirmed: displayValue === "To be confirmed",
      status: item.status,
      source: item.source,
      quote: item.quoteVerified ? item.quote : null,
      quoteVerified: item.quoteVerified,
    };
  }

  if (hasRealUserEdit) {
    return {
      itemId: item.id,
      label: item.label,
      value: item.value!.trim(),
      isToBeConfirmed: false,
      status: item.status,
      source: "user_edit",
      quote: item.quoteVerified ? item.quote : null,
      quoteVerified: item.quoteVerified,
    };
  }

  return {
    itemId: item.id,
    label: item.label,
    value: "To be confirmed",
    isToBeConfirmed: true,
    status: item.status,
    source: item.source,
    quote: item.quoteVerified ? item.quote : null,
    quoteVerified: item.quoteVerified,
  };
}

/**
 * Builds the structured editable draft brief from ReviewItems.
 * Confirmed values use only client-stated wording; unresolved items strictly show "To be confirmed".
 */
export function buildBriefSections(items: ReviewItem[]): BriefSection[] {
  const byId = new Map<string, ReviewItem>();
  for (const item of items) {
    byId.set(item.id, item);
  }

  const usedIds = new Set<string>();
  const sections: BriefSection[] = SECTION_DECISION_MAP.map((sec) => {
    const rows: BriefRow[] = [];

    for (const decId of sec.decisionIds) {
      const item = byId.get(decId);
      if (item) {
        usedIds.add(item.id);
        rows.push(toBriefRow(item));
      }
    }

    for (const item of items) {
      if (!usedIds.has(item.id) && sec.extraCategories.includes(item.category)) {
        usedIds.add(item.id);
        rows.push(toBriefRow(item));
      }
    }

    return {
      id: sec.id,
      title: sec.title,
      rows,
    };
  });

  // Any remaining extra decision items go into Open decisions
  const openSection = sections.find((s) => s.id === "open-decisions");
  if (openSection) {
    for (const item of items) {
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        openSection.rows.push(toBriefRow(item));
      }
    }
  }

  return sections;
}

/**
 * Builds the initial Deliverables & Pending Decisions checklist from analysis items.
 */
export function buildInitialChecklist(items: ReviewItem[]): ChecklistEntry[] {
  const entries: ChecklistEntry[] = [];
  const confirmedDecisionIds = new Set([
    "decision-project-type",
    "decision-pages-screens",
    "decision-core-features",
    "decision-revision-rounds",
  ]);

  const seenLabels = new Set<string>();

  for (const item of items) {
    if (item.status === "confirmed") {
      const isDeliverableLike =
        item.category === "deliverable" ||
        item.category === "feature" ||
        item.category === "constraint" ||
        confirmedDecisionIds.has(item.id);

      if (!isDeliverableLike) continue;
      const valueText = (item.value ?? item.quote ?? item.label).trim();
      const key = `${item.label.toLowerCase()}:${valueText.toLowerCase()}`;
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);

      entries.push({
        id: `chk-${item.id}`,
        group: "confirmed",
        text: item.label === valueText ? item.label : `${item.label}: ${valueText}`,
        checked: false,
        sourceItemId: item.id,
      });
    } else {
      entries.push({
        id: `chk-${item.id}`,
        group: "pending",
        text: `To be confirmed: ${item.label}`,
        checked: false,
        sourceItemId: item.id,
      });
    }
  }

  return entries;
}
