import { buildBriefSections } from "../../lib/brief";
import { formatQuestionsWhatsApp } from "../../lib/copyFormats";
import { detectVagueTerms } from "../../lib/lexicon";
import type { ClientQuestion, ReviewItem } from "../../lib/types";
import { normalizeRequestText, verifyQuotes } from "../../lib/verifyQuotes";

export const DEMO_SHORT_TEXT = normalizeRequestText(
  "Build a modern website quickly. Needs a contact form."
);

const RAW_DEMO_ITEMS: ReviewItem[] = [
  {
    id: "feature-contact-form",
    category: "feature",
    label: "Contact form",
    status: "confirmed",
    quote: "contact form",
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: 'Client requested "contact form".',
    value: "Contact form",
    source: "client_text",
  },
  {
    id: "decision-design-direction",
    category: "decision",
    label: "modern",
    status: "unclear",
    quote: "modern",
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: '"modern" is subjective without visual references or style rules.',
    value: null,
    source: "client_text",
  },
  {
    id: "decision-pages-screens",
    category: "decision",
    label: "Number of pages",
    status: "missing",
    quote: null,
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: "Number of pages is not mentioned in the client's request.",
    value: null,
    source: "client_text",
  },
  {
    id: "decision-deadline",
    category: "decision",
    label: "Launch deadline",
    status: "unclear",
    quote: "quickly",
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: '"quickly" does not specify a calendar date.',
    value: null,
    source: "client_text",
  },
];

export const VERIFIED_DEMO_ITEMS = verifyQuotes(DEMO_SHORT_TEXT, RAW_DEMO_ITEMS);
export const DEMO_VAGUE_TERMS = detectVagueTerms(DEMO_SHORT_TEXT);

export const DEMO_BRIEF_SECTIONS = buildBriefSections([
  {
    id: "feature-contact-form",
    category: "feature",
    label: "Core feature",
    status: "confirmed",
    quote: "contact form",
    quoteStart: 39,
    quoteEnd: 51,
    quoteVerified: true,
    reason: 'Client requested "contact form".',
    value: "Contact form",
    source: "client_text",
  },
  {
    id: "decision-pages-screens",
    category: "decision",
    label: "Pages or screens",
    status: "missing",
    quote: null,
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: "Pages or screens not mentioned.",
    value: null,
    source: "client_text",
  },
  {
    id: "decision-deadline",
    category: "decision",
    label: "Deadline",
    status: "unclear",
    quote: "quickly",
    quoteStart: 23,
    quoteEnd: 30,
    quoteVerified: true,
    reason: '"quickly" has no target date.',
    value: null,
    source: "client_text",
  },
]);

export const DEMO_QUESTIONS: ClientQuestion[] = [
  {
    id: "q-pages",
    text: "How many pages should the website include?",
    priority: "blocker",
    resolvesItemId: "decision-pages-screens",
    included: true,
  },
  {
    id: "q-deadline",
    text: "What exact date do you need the site launched?",
    priority: "blocker",
    resolvesItemId: "decision-deadline",
    included: true,
  },
  {
    id: "q-modern",
    text: "Can you share 2 websites whose style feels right to you?",
    priority: "important",
    resolvesItemId: "decision-design-direction",
    included: true,
  },
];

export const DEMO_WHATSAPP_PREVIEW = formatQuestionsWhatsApp(DEMO_QUESTIONS);
