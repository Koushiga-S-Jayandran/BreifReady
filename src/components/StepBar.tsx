import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type StepPath = "/tool/paste" | "/tool/review" | "/tool/brief" | "/tool/questions";

interface StepDef {
  number: number;
  label: string;
  path: StepPath;
}

const STEPS: StepDef[] = [
  { number: 1, label: "Paste", path: "/tool/paste" },
  { number: 2, label: "Review", path: "/tool/review" },
  { number: 3, label: "Brief", path: "/tool/brief" },
  { number: 4, label: "Questions", path: "/tool/questions" },
];

interface StepBarProps {
  currentPath: StepPath | null;
  hasAnalysis: boolean;
}

export function StepBar({ currentPath, hasAnalysis }: StepBarProps) {
  const navigate = useNavigate();
  const currentIdx = currentPath ? STEPS.findIndex((s) => s.path === currentPath) : -1;
  const currentStep = currentIdx >= 0 ? STEPS[currentIdx] : STEPS[1];

  return (
    <nav
      aria-label="Brief creation steps"
      className="border-b border-[var(--bg-line)] bg-[var(--bg-deep)] text-[var(--on-dark)]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-3 sm:px-6">
        {/* Mobile compact indicator */}
        <div className="flex items-center justify-between md:hidden">
          <span className="text-[1rem] font-semibold text-[var(--on-dark)]">
            {currentPath
              ? `Step ${currentStep.number} of 4: ${currentStep.label}`
              : "Evidence Ledger"}
          </span>
        </div>

        {/* Desktop step bar */}
        <ol className="hidden md:flex items-center gap-6">
          {STEPS.map((step, idx) => {
            const isCurrent = step.path === currentPath;
            const isLocked = !hasAnalysis && step.path !== "/tool/paste";
            const isCompleted = hasAnalysis && currentIdx >= 0 && idx < currentIdx;

            return (
              <li key={step.path}>
                <button
                  type="button"
                  disabled={isLocked}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-disabled={isLocked}
                  onClick={() => {
                    if (!isLocked) navigate(step.path);
                  }}
                  className={`inline-flex min-h-[2.75rem] items-center gap-2.5 px-1 py-1.5 text-[1rem] whitespace-nowrap transition-colors ${
                    isCurrent
                      ? "border-b-2 border-[var(--emerald)] font-semibold text-[var(--on-dark)]"
                      : isLocked
                        ? "cursor-not-allowed text-[var(--on-dark-muted)] opacity-60"
                        : isCompleted
                          ? "font-medium text-[var(--on-dark)] hover:text-[var(--emerald)]"
                          : "text-[var(--on-dark-muted)] hover:text-[var(--on-dark)]"
                  }`}
                >
                  {isCompleted ? (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--confirmed-pill-bg)] text-[var(--confirmed-pill-fg)]">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </span>
                  ) : (
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-[0.875rem] font-semibold tabular-nums ${
                        isCurrent
                          ? "border-[var(--emerald)] bg-[var(--emerald)] text-[var(--bg-deep)]"
                          : "border-[var(--on-dark-muted)] bg-transparent text-[var(--on-dark-muted)]"
                      }`}
                    >
                      {step.number}
                    </span>
                  )}
                  <span>{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
