import { ArrowLeft, Loader2 } from "lucide-react";

interface StickyActionBarProps {
  primaryLabel: string;
  primaryLoadingLabel?: string;
  primaryLoading?: boolean;
  primaryDisabled?: boolean;
  onPrimaryClick: () => void;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
}

export function StickyActionBar({
  primaryLabel,
  primaryLoadingLabel,
  primaryLoading = false,
  primaryDisabled = false,
  onPrimaryClick,
  secondaryLabel,
  onSecondaryClick,
}: StickyActionBarProps) {
  return (
    <div className="sticky bottom-0 z-20 border-t border-[var(--bg-line)] bg-[var(--bg-deep)] py-3 text-[var(--on-dark)]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <div>
          {secondaryLabel && onSecondaryClick ? (
            <button
              type="button"
              onClick={onSecondaryClick}
              className="btn-secondary-on-page"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{secondaryLabel}</span>
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onPrimaryClick}
          disabled={primaryDisabled || primaryLoading}
          className="btn-primary ml-auto"
        >
          {primaryLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>{primaryLoadingLabel ?? "Working…"}</span>
            </>
          ) : (
            <span>{primaryLabel}</span>
          )}
        </button>
      </div>
    </div>
  );
}
