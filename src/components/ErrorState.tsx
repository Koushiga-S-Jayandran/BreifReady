import { AlertCircle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-[8px] border border-[var(--missing-pill-bg)] bg-[var(--missing-tint)] p-6 shadow-[0_24px_40px_-22px_rgba(0,0,0,0.6)]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-1 h-5 w-5 shrink-0 text-[var(--missing-tint-fg)]"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-[1.75rem] leading-[1.25] text-[var(--ink)]">
            Analysis could not finish
          </h2>
          <p className="mt-2 max-w-[65ch] text-[1.125rem] leading-[1.7] text-[var(--missing-tint-fg)]">
            {message}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="btn-primary mt-5"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    </div>
  );
}
