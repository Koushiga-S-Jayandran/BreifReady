import type { ReviewItem } from "./types";

/**
 * Strips control characters (preserving tabs/newlines), normalizes line endings,
 * collapses horizontal whitespace runs, and trims leading/trailing whitespace.
 * Pasted text is always treated strictly as plain data.
 */
export function normalizeRequestText(raw: string): string {
  return raw
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Quote verification (critical rule):
 * For every item with a quote, normalizes whitespace and case-insensitively checks
 * that the quote exists verbatim in the normalized original text.
 * - If found: sets quoteVerified = true, updates exact quote substring and offsets.
 * - If NOT found: downgrades confirmed -> unclear, clears quote/value, and explains why.
 */
export function verifyQuotes(originalText: string, items: ReviewItem[]): ReviewItem[] {
  return items.map((item) => {
    if (item.status === "missing") {
      return {
        ...item,
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        value: null,
      };
    }

    const rawQuote = item.quote?.trim() ?? "";
    if (!rawQuote) {
      return {
        ...item,
        status: "unclear",
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        value: null,
        reason: "Quote could not be verified in the original text",
      };
    }

    const tokens = rawQuote.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      return {
        ...item,
        status: "unclear",
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        value: null,
        reason: "Quote could not be verified in the original text",
      };
    }

    const pattern = tokens.map(escapeRegExp).join("\\s+");
    const regex = new RegExp(pattern, "i");
    const match = regex.exec(originalText);

    if (!match) {
      return {
        ...item,
        status: "unclear",
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        value: null,
        reason: "Quote could not be verified in the original text",
      };
    }

    const start = match.index;
    const end = start + match[0].length;

    return {
      ...item,
      quote: originalText.slice(start, end),
      quoteStart: start,
      quoteEnd: end,
      quoteVerified: true,
    };
  });
}
