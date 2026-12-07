import { AlertCircle, CheckCircle2, ChevronDown, OctagonAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { computeReadiness, type ReadinessBand } from "../lib/readiness";
import type { ReviewItem } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

interface ReadinessMeterProps {
  items: ReviewItem[];
  onResolveItem: (itemId: string) => void;
}

const BAND_META: Record<
  ReadinessBand,
  {
    Icon: typeof CheckCircle2;
    textClass: string;
    segmentFilledClass: string;
  }
> = {
  not_ready: {
    Icon: OctagonAlert,
    textClass: "text-[var(--missing-fg)]",
    segmentFilledClass: "bg-[var(--missing-fg)]",
  },
  almost_ready: {
    Icon: AlertCircle,
    textClass: "text-[var(--unclear-fg)]",
    segmentFilledClass: "bg-[var(--unclear-fg)]",
  },
  ready: {
    Icon: CheckCircle2,
    textClass: "text-[var(--confirmed-fg)]",
    segmentFilledClass: "bg-[var(--confirmed-fg)]",
  },
};

export function ReadinessMeter({ items, onResolveItem }: ReadinessMeterProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const readiness = computeReadiness(items);
  const { Icon, textClass, segmentFilledClass } = BAND_META[readiness.band];

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex min-h-[3rem] w-full items-center justify-between gap-3 rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-2.5 text-left transition-colors hover:bg-[var(--paper)]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Icon className={`h-5 w-5 shrink-0 ${textClass}`} aria-hidden="true" />
            <span className="text-[1rem] font-semibold tabular-nums text-[var(--ink)]">
              {readiness.settledCount} of {readiness.total} settled
            </span>
            <span className={`text-[1rem] font-medium ${textClass}`}>
              — {readiness.bandLabel}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1" aria-hidden="true">
            {readiness.decisions.map((decision) => (
              <span
                key={decision.id}
                className={`h-2 flex-1 rounded-[2px] ${
                  decision.settled ? segmentFilledClass : "bg-[var(--hairline)]"
                }`}
              />
            ))}
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[var(--muted)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="12 tracked project decisions"
          className="absolute left-0 right-0 z-40 mt-2 rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:left-auto sm:w-[26rem]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[var(--hairline)] pb-3">
            <div>
              <p className="text-[1rem] font-semibold text-[var(--muted)]">
                Readiness score
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <Icon className={`h-4 w-4 shrink-0 ${textClass}`} aria-hidden="true" />
                <span className={`text-[1rem] font-semibold ${textClass}`}>
                  {readiness.bandLabel}
                </span>
              </div>
            </div>
            <span className="text-[1.125rem] font-semibold tabular-nums text-[var(--ink)]">
              {readiness.settledCount}/{readiness.total}
            </span>
          </div>

          <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
            {readiness.decisions.map((decision) => (
              <li
                key={decision.id}
                className="flex items-center justify-between gap-2 rounded-[6px] px-2 py-2 text-[1rem] hover:bg-[var(--paper)]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[var(--ink)]">
                    {decision.label}
                  </p>
                  {decision.source === "user_edit" ? (
                    <p className="text-[0.875rem] text-[var(--clay)]">
                      Edited by you
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={decision.status} />
                  <button
                    type="button"
                    onClick={() => {
                      onResolveItem(decision.id);
                      setOpen(false);
                    }}
                    className="rounded-[6px] px-2.5 py-1.5 text-[1rem] font-semibold text-[var(--accent)] hover:bg-[var(--paper)]"
                  >
                    View
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
