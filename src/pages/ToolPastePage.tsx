import { useNavigate } from "react-router-dom";
import { ErrorState } from "../components/ErrorState";
import { StickyActionBar } from "../components/StickyActionBar";
import { SAMPLE_PRESETS } from "../lib/types";
import { useDraftStore } from "../store/draftStore";

const MAX_CHARS = 4000;
const WARN_CHARS = 3600;

export function ToolPastePage() {
  const { state, setRequestText, runAnalysis } = useDraftStore();
  const navigate = useNavigate();

  const charCount = state.requestText.length;
  const wordCount = state.requestText.trim()
    ? state.requestText.trim().split(/\s+/).length
    : 0;
  const isOverLimit = charCount > MAX_CHARS;
  const isNearLimit = charCount >= WARN_CHARS && charCount <= MAX_CHARS;
  const isShortInput = wordCount > 0 && wordCount < 3;

  const handleAnalyze = async (overrideText?: string) => {
    const ok = await runAnalysis(overrideText);
    if (ok) {
      navigate("/tool/review");
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1100px] flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <header>
          <h1 className="text-[var(--ink)]">Paste the client message</h1>
        </header>

        {state.analyzeError ? (
          <ErrorState
            message={state.analyzeError}
            onRetry={() => void handleAnalyze()}
          />
        ) : null}

        <div>
          <label htmlFor="paste-request-textarea" className="sr-only">
            Client message
          </label>
          <textarea
            id="paste-request-textarea"
            value={state.requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="Paste the client's message here…"
            aria-describedby="paste-char-counter paste-privacy-note"
            className="min-h-[320px] w-full resize-y rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] p-6 text-[1.125rem] leading-[1.7] text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[1rem] leading-[1.6]">
            <p id="paste-privacy-note" className="text-[var(--muted)]">
              Nothing leaves your browser. Everything stays on this device.
            </p>
            <span
              id="paste-char-counter"
              className={`font-semibold tabular-nums ${
                isOverLimit
                  ? "text-[var(--missing-fg)]"
                  : isNearLimit
                    ? "text-[var(--unclear-fg)]"
                    : "text-[var(--muted)]"
              }`}
            >
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
          </div>

          {state.validationMessage ? (
            <p role="alert" className="mt-3 text-[1rem] font-semibold text-[var(--missing-fg)]">
              {state.validationMessage}
            </p>
          ) : isOverLimit ? (
            <p role="alert" className="mt-3 text-[1rem] font-semibold text-[var(--missing-fg)]">
              Please shorten the request to 4,000 characters
            </p>
          ) : isShortInput ? (
            <p className="mt-3 text-[1rem] font-medium text-[var(--unclear-fg)]">
              Short note ({wordCount} {wordCount === 1 ? "word" : "words"}). Add more detail if you have it.
            </p>
          ) : null}
        </div>

        <section aria-label="Sample presets" className="space-y-3">
          <p className="text-[1rem] font-medium text-[var(--muted)]">
            Or load a sample request:
          </p>
          <div className="flex flex-wrap gap-3">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={state.isAnalyzing}
                onClick={() => void handleAnalyze(preset.text)}
                className="btn-secondary"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </section>
      </div>

      <StickyActionBar
        primaryLabel="Analyze request"
        primaryLoadingLabel="Analyzing…"
        primaryLoading={state.isAnalyzing}
        primaryDisabled={isOverLimit}
        onPrimaryClick={() => void handleAnalyze()}
      />
    </div>
  );
}
