import { TRACKED_DECISIONS, type ReviewItem, type Source, type Status } from "./types";

export type ReadinessBand = "not_ready" | "almost_ready" | "ready";

export interface DecisionReadinessEntry {
  id: string;
  label: string;
  status: Status;
  source: Source;
  settled: boolean;
}

export interface ReadinessResult {
  settledCount: number;
  total: number;
  band: ReadinessBand;
  bandLabel: string;
  decisions: DecisionReadinessEntry[];
}

/**
 * Computes readiness score from the 12 tracked decisions.
 * A decision counts as settled ONLY if status === "confirmed" AND source !== "user_edit".
 * User edits never silently convert unresolved fields into "Confirmed".
 */
export function computeReadiness(items: ReviewItem[]): ReadinessResult {
  const byId = new Map<string, ReviewItem>();
  for (const item of items) {
    byId.set(item.id, item);
  }

  const decisions: DecisionReadinessEntry[] = TRACKED_DECISIONS.map((meta) => {
    const item = byId.get(meta.id);
    const status: Status = item?.status ?? "missing";
    const source: Source = item?.source ?? "client_text";
    const settled = status === "confirmed" && source !== "user_edit";
    return {
      id: meta.id,
      label: item?.label ?? meta.label,
      status,
      source,
      settled,
    };
  });

  const settledCount = decisions.filter((d) => d.settled).length;
  const total = TRACKED_DECISIONS.length;

  let band: ReadinessBand;
  let bandLabel: string;
  if (settledCount <= 4) {
    band = "not_ready";
    bandLabel = "Not ready to start";
  } else if (settledCount <= 8) {
    band = "almost_ready";
    bandLabel = "Almost ready: resolve blockers";
  } else {
    band = "ready";
    bandLabel = "Ready to start";
  }

  return {
    settledCount,
    total,
    band,
    bandLabel,
    decisions,
  };
}
