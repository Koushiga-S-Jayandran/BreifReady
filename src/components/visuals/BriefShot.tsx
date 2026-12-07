import { StatusBadge } from "../StatusBadge";
import { BrowserFrame } from "./BrowserFrame";
import { DEMO_BRIEF_SECTIONS } from "./sampleVisualData";

interface BriefShotProps {
  tilt?: "none" | "left" | "right";
  taped?: boolean;
  className?: string;
}

export function BriefShot({
  tilt = "left",
  taped = true,
  className = "",
}: BriefShotProps) {
  const rows = DEMO_BRIEF_SECTIONS.flatMap((section) => section.rows).slice(0, 3);

  return (
    <BrowserFrame
      url="briefready.app/tool/brief"
      tilt={tilt}
      taped={taped}
      ariaLabel="Editable draft brief demonstration showing verified value and To be confirmed fields"
      className={className}
    >
      <div className="p-5 space-y-3">
        <div className="border-b border-[var(--paper-line)] pb-3">
          <span className="card-kicker">
            Draft brief
          </span>
        </div>

        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.itemId}
              className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[1rem] font-semibold text-[var(--ink)]">
                  {row.label}
                </span>
                <StatusBadge status={row.status} />
              </div>

              <div className="mt-2">
                {row.isToBeConfirmed ? (
                  <span className="missing-box inline-flex items-center gap-2 px-3 py-1 text-[0.9375rem] font-medium">
                    <span
                      aria-hidden="true"
                      className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--missing-pill-bg)] bg-[var(--paper)]"
                    />
                    <span>To be confirmed</span>
                  </span>
                ) : (
                  <span className="block rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper)] px-3 py-1.5 text-[1rem] text-[var(--ink)]">
                    {row.value}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  );
}
