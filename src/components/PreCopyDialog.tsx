import { useEffect, useId, useRef, useState } from "react";

interface PreCopyDialogProps {
  open: boolean;
  title: string;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  onConfirmCopy: () => void;
  onCancel: () => void;
}

/**
 * Concise pre-copy confirmation dialog:
 * a title, three counts, one checkbox, two buttons.
 */
export function PreCopyDialog({
  open,
  title,
  confirmedCount,
  unclearCount,
  missingCount,
  onConfirmCopy,
  onCancel,
}: PreCopyDialogProps) {
  const [checked, setChecked] = useState(false);
  const titleId = useId();
  const checkboxId = useId();
  const checkboxRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      setChecked(false);
      return;
    }
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    checkboxRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocusRef.current?.focus();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] p-6"
      >
        <h2 id={titleId} className="text-[1.75rem] leading-[1.25] text-[var(--ink)]">
          {title}
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-[6px] bg-[var(--confirmed-bg)] px-2 py-2.5 text-[var(--confirmed-fg)]">
            <span className="block text-[1.25rem] font-semibold tabular-nums">{confirmedCount}</span>
            <span className="block text-[0.875rem] font-medium">Confirmed</span>
          </div>
          <div className="rounded-[6px] bg-[var(--unclear-bg)] px-2 py-2.5 text-[var(--unclear-fg)]">
            <span className="block text-[1.25rem] font-semibold tabular-nums">{unclearCount}</span>
            <span className="block text-[0.875rem] font-medium">Unclear</span>
          </div>
          <div className="rounded-[6px] bg-[var(--missing-bg)] px-2 py-2.5 text-[var(--missing-fg)]">
            <span className="block text-[1.25rem] font-semibold tabular-nums">{missingCount}</span>
            <span className="block text-[0.875rem] font-medium">Missing</span>
          </div>
        </div>

        <label
          htmlFor={checkboxId}
          className="mt-5 flex cursor-pointer items-start gap-3 text-[1rem] leading-[1.6] text-[var(--ink)]"
        >
          <input
            ref={checkboxRef}
            id={checkboxId}
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 rounded-[4px] border-[var(--hairline)] accent-[var(--accent)]"
          />
          <span>I reviewed this draft before copying.</span>
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            disabled={!checked}
            onClick={onConfirmCopy}
            className="btn-primary"
          >
            Copy now
          </button>
        </div>
      </div>
    </div>
  );
}
