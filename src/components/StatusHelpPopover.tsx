import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function StatusHelpPopover() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="What Confirmed, Unclear, and Missing mean"
        className="inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] px-3 text-[1rem] font-semibold text-[var(--ink)] hover:bg-[var(--paper)]"
      >
        ?
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Status guide"
          className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] p-5"
        >
          <ul className="space-y-3 text-[1rem] leading-[1.5]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--confirmed-fg)]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[var(--ink)]">Confirmed:</strong>{" "}
                <span className="text-[var(--muted)]">Client stated this with a verified quote.</span>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-[var(--unclear-fg)]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[var(--ink)]">Unclear:</strong>{" "}
                <span className="text-[var(--muted)]">Mentioned with vague words that need limits.</span>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <HelpCircle className="mt-1 h-4 w-4 shrink-0 text-[var(--missing-fg)]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[var(--ink)]">Missing:</strong>{" "}
                <span className="text-[var(--muted)]">Not stated in the client message at all.</span>
              </span>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
