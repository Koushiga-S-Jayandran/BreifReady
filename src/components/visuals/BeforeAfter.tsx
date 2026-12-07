import { StatusBadge } from "../StatusBadge";
import { DEMO_SHORT_TEXT, VERIFIED_DEMO_ITEMS } from "./sampleVisualData";

interface BeforeAfterProps {
  className?: string;
}

export function BeforeAfter({ className = "" }: BeforeAfterProps) {
  const shown = VERIFIED_DEMO_ITEMS.slice(0, 3);

  return (
    <div
      role="region"
      aria-label="Comparison between raw client message and verified BriefReady flags"
      className={`grid grid-cols-1 items-center gap-4 lg:grid-cols-11 ${className}`}
    >
      {/* Left: What the client sent */}
      <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 lg:col-span-5">
        <p className="card-kicker">
          What the client sent
        </p>
        <div className="mt-3 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] p-4">
          <p className="evidence text-[0.9375rem] leading-[1.65] text-[var(--ink)]">
            {DEMO_SHORT_TEXT}
          </p>
        </div>
      </div>

      {/* Hand-drawn SVG bracket joining them */}
      <div className="flex justify-center lg:col-span-1" aria-hidden="true">
        <svg viewBox="0 0 36 80" fill="none" className="hidden h-20 w-8 lg:block">
          <path
            d="M4 10C16 10 18 22 18 32C18 38 24 40 30 40C24 40 18 42 18 48C18 58 16 70 4 70"
            stroke="var(--confirmed-pill-bg)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg viewBox="0 0 80 28" fill="none" className="h-7 w-20 lg:hidden">
          <path
            d="M8 4C8 14 22 14 34 14C38 14 40 19 40 24C40 19 42 14 46 14C58 14 72 14 72 4"
            stroke="var(--confirmed-pill-bg)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Right: What BriefReady shows */}
      <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4 lg:col-span-5">
        <p className="card-kicker">
          What BriefReady shows
        </p>
        <ul className="mt-3 space-y-2.5">
          {shown.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-2.5"
            >
              <span className="text-[1rem] font-medium text-[var(--ink)]">
                {item.label}
              </span>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
