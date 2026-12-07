import type { VagueTerm } from "./types";

export interface LexiconEntry {
  phrase: string;
  why: string;
}

/**
 * Deterministic lexicon of vague, subjective, or non-measurable project phrases.
 * Matched case-insensitively on word boundaries.
 */
export const VAGUE_LEXICON: LexiconEntry[] = [
  {
    phrase: "as soon as possible",
    why: "Gives no calendar deadline, making capacity planning and milestone scheduling guesswork.",
  },
  {
    phrase: "user-friendly",
    why: "Subjective usability goal without defining target users, key tasks, or accessibility needs.",
  },
  {
    phrase: "similar to",
    why: "Unclear which specific features, layout, or visual style should be borrowed from the reference.",
  },
  {
    phrase: "like Amazon",
    why: "Amazon encompasses thousands of complex features; the required subset must be named explicitly.",
  },
  {
    phrase: "like Apple",
    why: "References an iconic aesthetic without specifying concrete layout, typography, or asset expectations.",
  },
  {
    phrase: "a few",
    why: "Ambiguous quantity that directly affects scope, design effort, and pricing.",
  },
  {
    phrase: "modern",
    why: "Subjective style term; clients often mean very different visual directions by 'modern'.",
  },
  {
    phrase: "simple",
    why: "Can mean minimalist visuals, fewer features, or an easier checkout—each has a different cost.",
  },
  {
    phrase: "clean",
    why: "Subjective aesthetic adjective without layout density, color palette, or typography references.",
  },
  {
    phrase: "quickly",
    why: "Does not specify whether the target is days, weeks, or a firm launch date.",
  },
  {
    phrase: "fast",
    why: "Could refer to delivery timeline or technical page-load performance targets.",
  },
  {
    phrase: "ASAP",
    why: "Signals urgency without a concrete due date or launch dependency.",
  },
  {
    phrase: "soon",
    why: "Open-ended timeframe that cannot be turned into a reliable delivery schedule.",
  },
  {
    phrase: "urgent",
    why: "Indicates priority without naming the hard deadline or rush scope tradeoffs.",
  },
  {
    phrase: "professional",
    why: "No measurable quality bar or brand reference to align visual and copy tone.",
  },
  {
    phrase: "nice",
    why: "Subjective impression that leaves visual direction and acceptance criteria undefined.",
  },
  {
    phrase: "beautiful",
    why: "Aesthetic preference that requires concrete visual examples before design starts.",
  },
  {
    phrase: "some",
    why: "Unbounded count or scope item; exact deliverables need to be enumerated.",
  },
  {
    phrase: "many",
    why: "Unbounded quantity that prevents accurate estimation and timeline planning.",
  },
  {
    phrase: "good",
    why: "Subjective quality label with no testable acceptance criteria.",
  },
  {
    phrase: "best",
    why: "Unspecified benchmark; unclear whether optimizing for speed, cost, or polish.",
  },
  {
    phrase: "minimal",
    why: "Could mean sparse UI, limited features, or stripped-back branding assets.",
  },
  {
    phrase: "attractive",
    why: "Subjective visual goal without audience context or brand references.",
  },
  {
    phrase: "engaging",
    why: "Could imply animations, video, interactive tools, or copywriting—each changes scope.",
  },
  {
    phrase: "easy",
    why: "Does not specify which user flow needs simplification or who administers the system.",
  },
  {
    phrase: "flexible",
    why: "Often hides unstated future requirements like custom fields, roles, or CMS editing.",
  },
  {
    phrase: "scalable",
    why: "Infrastructure and architecture vary drastically depending on expected traffic or user volume.",
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Finds all vague terms in normalized text using case-insensitive word-boundary matching.
 * Longest phrases are matched first to avoid redundant sub-matches inside longer phrases.
 */
export function detectVagueTerms(text: string): VagueTerm[] {
  const sorted = [...VAGUE_LEXICON].sort((a, b) => b.phrase.length - a.phrase.length);
  const found: VagueTerm[] = [];

  for (const entry of sorted) {
    const tokens = entry.phrase.split(/\s+/).map(escapeRegExp).join("\\s+");
    const regex = new RegExp(`\\b${tokens}\\b`, "gi");
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = found.some((existing) => start < existing.end && end > existing.start);
      if (!overlaps) {
        found.push({
          term: match[0],
          start,
          end,
          why: entry.why,
        });
      }
    }
  }

  return found.sort((a, b) => a.start - b.start);
}
