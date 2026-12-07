import { CheckCircle2, RotateCcw, X } from "lucide-react";

interface ToastProps {
  message: string | null;
  actionLabel?: string | null;
  onAction?: () => void;
  onDismiss: () => void;
}

export function Toast({ message, actionLabel, onAction, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-24 right-4 z-50 max-w-[calc(100vw-2rem)]"
    >
      {message ? (
        <div
          role="status"
          className="editorial-card pointer-events-auto flex items-center gap-3 px-4 py-3 text-[1rem] font-medium text-[var(--ink)] sm:px-5"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--confirmed-pill-bg)]" aria-hidden="true" />
          <span>{message}</span>
          {actionLabel && onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="btn-inline min-h-[2.25rem] px-3 py-1 text-[0.9375rem]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{actionLabel}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-0.5 inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
