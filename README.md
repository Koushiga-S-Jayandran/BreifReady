# BriefReady

BriefReady turns a vague client project request into a verified, editable project brief, deliverables checklist, and prioritized list of client questions.

It never presents an assumption as a fact: every confirmed or unclear point must be backed by a verified quote from the client's original text, and anything not stated stays marked **To be confirmed**.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (runs on port 3000):
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` — Start the Vite development server on `http://localhost:3000`
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Type-check the codebase with `tsc --noEmit`
- `npm test` — Run the unit test suite (`src/lib/briefready.test.ts`)

## File Overview

```text
src/
├── App.tsx                         # Main layout, resizable desktop split, ARIA tabs, dialogs
├── index.css                       # Tailwind v4 setup, dark mode variant, underline & motion utilities
├── store/
│   └── draftStore.ts               # Central React Context + useReducer store + localStorage sync
├── lib/
│   ├── types.ts                    # Core data model, 12 tracked decisions, sample presets
│   ├── analyze.ts                  # Deterministic mock analyzer (analyzeRequest)
│   ├── verifyQuotes.ts             # Text normalization and quote offset verification
│   ├── lexicon.ts                  # Deterministic vague-term lexicon and matcher
│   ├── readiness.ts                # 12-decision readiness score calculator
│   ├── brief.ts                    # Structured brief sections & initial checklist mapper
│   ├── copyFormats.ts              # Plain text, Markdown, checklist, and WhatsApp formatters
│   ├── storage.ts                  # localStorage persistence (key: "briefready.draft.v1")
│   └── briefready.test.ts          # Unit tests for quote verification, readiness, and copy formats
└── components/
    ├── TopBar.tsx                  # Sticky header with presets, readiness meter, clear draft, theme toggle
    ├── RequestPane.tsx             # Editable request input, char counter, mobile collapse, annotated view
    ├── AnnotatedText.tsx           # Quote-highlighted text with vague-term tooltips
    ├── ReviewList.tsx              # Filterable review cards, vague term drawer, gap detector
    ├── ReviewCard.tsx              # Evidence card with quote verification badge & inline editing
    ├── StatusBadge.tsx             # Accessible status indicator (icon + label)
    ├── ReadinessMeter.tsx          # 12-segment readiness bar & decision popover
    ├── VagueTermList.tsx           # Expandable list of flagged vague terms
    ├── BriefTab.tsx                # Editable brief rows with "To be confirmed" pills
    ├── ChecklistTab.tsx            # Confirmed deliverables & pending decisions checklist
    ├── QuestionsTab.tsx            # Prioritized client questions with reorder & WhatsApp copy
    ├── EmptyState.tsx              # Empty state with sample presets
    ├── ErrorState.tsx              # Inline retry alert (testable via ?fail=1)
    ├── SkeletonCard.tsx            # Loading placeholder cards
    ├── ConfirmDialog.tsx           # Accessible confirmation modal
    └── Toast.tsx                   # Polite aria-live copy confirmation toast
```

## Swapping the Mock Analyzer for a Real API

All analysis goes through a single async function in `src/lib/analyze.ts`:

```ts
export async function analyzeRequest(text: string): Promise<AnalysisResult>
```

To connect a backend endpoint later without changing any UI component:

1. Replace the rule-based extraction body in `analyzeRequest(text)` with a `fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) })` call.
2. Keep `normalizeRequestText(text)` on the input and run `verifyQuotes(normalizedText, response.items)` on the returned items so the UI's quote-verification guarantee remains enforced client-side.

## Libraries Used

- **React** (`react`, `react-dom`) — UI rendering and state hooks
- **Vite** (`vite`, `@vitejs/plugin-react`) — Development server and production bundler
- **TypeScript** (`typescript`) — Static type checking
- **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`) — Utility-first styling and responsive layout
- **Lucide React** (`lucide-react`) — Accessible UI icons
- **tsx** (`tsx`, devDependency) — Running TypeScript unit tests
