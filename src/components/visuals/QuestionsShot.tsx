import { BrowserFrame } from "./BrowserFrame";
import { DEMO_QUESTIONS, DEMO_WHATSAPP_PREVIEW } from "./sampleVisualData";

interface QuestionsShotProps {
  tilt?: "none" | "left" | "right";
  taped?: boolean;
  className?: string;
}

export function QuestionsShot({
  tilt = "right",
  taped = true,
  className = "",
}: QuestionsShotProps) {
  return (
    <BrowserFrame
      url="briefready.app/tool/questions"
      tilt={tilt}
      taped={taped}
      ariaLabel="Client questions list and WhatsApp message preview"
      className={className}
    >
      <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-12">
        <div className="space-y-2.5 md:col-span-7">
          <p className="card-kicker">
            Must answer first
          </p>
          {DEMO_QUESTIONS.map((q) => (
            <div
              key={q.id}
              className="flex items-start gap-2.5 rounded-[8px] border border-[var(--paper-line)] bg-[var(--paper-2)] p-3"
            >
              <span
                aria-hidden="true"
                className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-[var(--confirmed-pill-bg)] bg-[var(--confirmed-pill-bg)] text-[var(--confirmed-pill-fg)]"
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <path d="M2.5 6.2L5 8.7L9.5 3.5" />
                </svg>
              </span>
              <span className="text-[0.9375rem] leading-[1.5] text-[var(--ink)]">
                {q.text}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 md:col-span-5">
          <p className="card-kicker">
            Message preview
          </p>
          <div className="rounded-[8px] border border-[var(--paper-line)] bg-[var(--confirmed-hl)] p-3.5 text-[0.875rem] leading-[1.55] text-[var(--ink)] whitespace-pre-line">
            {DEMO_WHATSAPP_PREVIEW}
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}
