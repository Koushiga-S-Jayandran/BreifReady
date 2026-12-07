import { CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-24 right-4 z-50"
    >
      {message ? (
        <div
          role="status"
          className="editorial-card pointer-events-auto flex items-center gap-3 px-5 py-3 text-[1rem] font-medium text-[var(--ink)]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--confirmed-pill-bg)]" aria-hidden="true" />
          <span>{message}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-1 inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
