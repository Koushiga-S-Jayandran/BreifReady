import { useEffect, useMemo, useRef, useState } from "react";
import type { ReviewItem, VagueTerm } from "../lib/types";

interface AnnotatedTextProps {
  originalText: string;
  items: ReviewItem[];
  vagueTerms: VagueTerm[];
  activeItemId: string | null;
  pulseRequestToken: number;
  onSelectItemInReview: (itemId: string) => void;
  onAskAboutVagueTerm: (term: string, why: string) => void;
}

type SegmentKind = "plain" | "vague" | "unclear" | "confirmed" | "active";

interface TextSegment {
  key: string;
  start: number;
  end: number;
  text: string;
  kind: SegmentKind;
  primaryItemId: string | null;
  vagueTerm: VagueTerm | null;
}

export function AnnotatedText({
  originalText,
  items,
  vagueTerms,
  activeItemId,
  pulseRequestToken,
  onSelectItemInReview,
  onAskAboutVagueTerm,
}: AnnotatedTextProps) {
  const activeAnchorRef = useRef<HTMLButtonElement | null>(null);
  const [openTooltipKey, setOpenTooltipKey] = useState<string | null>(null);

  const segments = useMemo<TextSegment[]>(() => {
    const boundaries = new Set<number>([0, originalText.length]);

    const verifiedItems = items.filter(
      (item) =>
        item.quoteVerified &&
        item.quoteStart !== null &&
        item.quoteEnd !== null &&
        item.quoteStart < item.quoteEnd
    );

    for (const item of verifiedItems) {
      boundaries.add(item.quoteStart!);
      boundaries.add(item.quoteEnd!);
    }
    for (const vt of vagueTerms) {
      boundaries.add(vt.start);
      boundaries.add(vt.end);
    }

    const sortedPoints = Array.from(boundaries).sort((a, b) => a - b);
    const rawSegments: TextSegment[] = [];

    for (let i = 0; i < sortedPoints.length - 1; i++) {
      const start = sortedPoints[i];
      const end = sortedPoints[i + 1];
      if (start >= end) continue;

      const coveringActive = verifiedItems.find(
        (item) => item.id === activeItemId && item.quoteStart! <= start && item.quoteEnd! >= end
      );
      const coveringConfirmed = verifiedItems.find(
        (item) => item.status === "confirmed" && item.quoteStart! <= start && item.quoteEnd! >= end
      );
      const coveringUnclear = verifiedItems.find(
        (item) => item.status === "unclear" && item.quoteStart! <= start && item.quoteEnd! >= end
      );
      const coveringVague = vagueTerms.find((vt) => vt.start <= start && vt.end >= end) ?? null;

      let kind: SegmentKind = "plain";
      let primaryItemId: string | null = null;

      if (coveringActive) {
        kind = "active";
        primaryItemId = coveringActive.id;
      } else if (coveringConfirmed) {
        kind = "confirmed";
        primaryItemId = coveringConfirmed.id;
      } else if (coveringUnclear) {
        kind = "unclear";
        primaryItemId = coveringUnclear.id;
      } else if (coveringVague) {
        kind = "vague";
      }

      rawSegments.push({
        key: `${start}-${end}-${kind}-${primaryItemId ?? ""}`,
        start,
        end,
        text: originalText.slice(start, end),
        kind,
        primaryItemId,
        vagueTerm: coveringVague,
      });
    }

    const merged: TextSegment[] = [];
    for (const seg of rawSegments) {
      const prev = merged[merged.length - 1];
      if (
        prev &&
        prev.kind === seg.kind &&
        prev.primaryItemId === seg.primaryItemId &&
        prev.vagueTerm?.start === seg.vagueTerm?.start
      ) {
        prev.end = seg.end;
        prev.text += seg.text;
        prev.key = `${prev.start}-${prev.end}-${prev.kind}-${prev.primaryItemId ?? ""}`;
      } else {
        merged.push(seg);
      }
    }

    return merged;
  }, [originalText, items, vagueTerms, activeItemId]);

  useEffect(() => {
    if (!activeItemId || pulseRequestToken === 0) return;
    const el = activeAnchorRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "center",
    });
  }, [activeItemId, pulseRequestToken]);

  let attachedActiveRef = false;

  return (
    <div
      className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-5 text-[1.125rem] leading-[1.7] text-[var(--ink)] whitespace-pre-wrap break-words"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenTooltipKey(null);
      }}
    >
      {segments.map((seg) => {
        if (seg.kind === "plain") {
          return <span key={seg.key}>{seg.text}</span>;
        }

        const isFirstActive = seg.kind === "active" && !attachedActiveRef;
        if (isFirstActive) attachedActiveRef = true;

        const hasVagueTooltip = Boolean(seg.vagueTerm);
        const isTooltipOpen = hasVagueTooltip && openTooltipKey === seg.key;

        const primaryItem = seg.primaryItemId
          ? items.find((item) => item.id === seg.primaryItemId)
          : undefined;
        const isConfirmed =
          seg.kind === "confirmed" || (seg.kind === "active" && primaryItem?.status === "confirmed");

        let highlightClass = "";
        if (seg.kind === "active") {
          highlightClass = `${
            isConfirmed ? "marker-highlight marker-confirmed" : "marker-highlight marker-unclear"
          } ring-2 ring-[var(--emerald)] animate-quote-pulse`;
        } else if (isConfirmed) {
          highlightClass = "marker-highlight marker-confirmed";
        } else {
          highlightClass = "marker-highlight marker-unclear";
        }

        return (
          <span
            key={seg.kind === "active" ? `${seg.key}-${pulseRequestToken}` : seg.key}
            className="relative inline"
            onMouseEnter={() => {
              if (hasVagueTooltip) setOpenTooltipKey(seg.key);
            }}
            onMouseLeave={() => {
              if (isTooltipOpen) setOpenTooltipKey(null);
            }}
          >
            <button
              ref={isFirstActive ? activeAnchorRef : undefined}
              type="button"
              data-item-id={seg.primaryItemId ?? undefined}
              onClick={() => {
                if (seg.primaryItemId) {
                  onSelectItemInReview(seg.primaryItemId);
                } else if (hasVagueTooltip) {
                  setOpenTooltipKey((prev) => (prev === seg.key ? null : seg.key));
                }
              }}
              onFocus={() => {
                if (hasVagueTooltip) setOpenTooltipKey(seg.key);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                  setOpenTooltipKey(null);
                }
              }}
              aria-describedby={isTooltipOpen ? `vague-tip-${seg.key}` : undefined}
              className={`inline cursor-pointer border-0 text-left font-inherit ${highlightClass}`}
            >
              {seg.text}
            </button>

            {isTooltipOpen && seg.vagueTerm ? (
              <span
                id={`vague-tip-${seg.key}`}
                role="tooltip"
                className="editorial-card absolute left-0 top-full z-30 mt-2 block w-80 max-w-[calc(100vw-3rem)] p-4 text-left text-[1rem] leading-[1.6]"
              >
                <span className="evidence block font-medium text-[var(--ink)]">
                  &ldquo;{seg.vagueTerm.term}&rdquo;
                </span>
                <span className="mt-1 block text-[var(--ink-muted)]">
                  {seg.vagueTerm.why}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAskAboutVagueTerm(seg.vagueTerm!.term, seg.vagueTerm!.why);
                    setOpenTooltipKey(null);
                  }}
                  className="mt-2 inline-flex font-semibold text-[var(--confirmed-pill-bg)] underline underline-offset-4"
                >
                  Ask the client
                </button>
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
