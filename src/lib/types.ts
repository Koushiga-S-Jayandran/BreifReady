/**
 * Core data model for BriefReady.
 * Every status, quote verification, and client question flows through these types.
 */

export type Status = "confirmed" | "unclear" | "missing";
export type Priority = "blocker" | "important" | "nice";
export type Source = "client_text" | "user_edit";
export type ItemCategory =
  | "deliverable"
  | "feature"
  | "constraint"
  | "date"
  | "responsibility"
  | "decision";

export interface ReviewItem {
  id: string;
  category: ItemCategory;
  label: string;                // e.g. "Contact form", "Deadline", "Number of pages"
  status: Status;
  quote: string | null;         // exact substring of the original text; null only when status = "missing"
  quoteStart: number | null;    // character offset in the normalised original text
  quoteEnd: number | null;
  quoteVerified: boolean;       // true only if quote was found verbatim in the original text
  reason: string;               // one line: why unclear/missing, or what was confirmed
  value: string | null;         // confirmed value, e.g. "Contact form"; null if not confirmed
  source: Source;
}

export interface VagueTerm {
  term: string;
  start: number;
  end: number;
  why: string;
}

export interface ClientQuestion {
  id: string;
  text: string;
  priority: Priority;
  resolvesItemId: string;
  included: boolean;
  source?: "generated" | "user_added";
  section?: "priority" | "custom";
}

export interface AnalysisResult {
  originalText: string;
  items: ReviewItem[];
  vagueTerms: VagueTerm[];
  questions: ClientQuestion[];
}

export interface ChecklistEntry {
  id: string;
  group: "confirmed" | "pending";
  text: string;
  checked: boolean;
  sourceItemId: string | null;
}

export type DecisionKey =
  | "project_type"
  | "pages_screens"
  | "core_features"
  | "content_provider"
  | "design_direction"
  | "deadline"
  | "budget"
  | "platform_tech"
  | "hosting_domain"
  | "revision_rounds"
  | "definition_of_done"
  | "approver";

export interface TrackedDecisionMeta {
  key: DecisionKey;
  id: string;
  label: string;
  defaultPriority: Priority;
  defaultQuestion: string;
}

/**
 * The 12 tracked decisions (fixed list, used for gap detection and the readiness score).
 *
 * Priority rules:
 * - Blocker: prevents quoting or starting (project type, pages or screens, core features,
 *   deadline, definition of done, budget).
 * - Important: needed for execution alignment (content provider, design direction, platform,
 *   revision rounds, approver).
 * - Nice-to-have: operational detail that can be settled early in kickoff (hosting and domain).
 */
export const TRACKED_DECISIONS: TrackedDecisionMeta[] = [
  {
    key: "project_type",
    id: "decision-project-type",
    label: "Project type",
    defaultPriority: "blocker",
    defaultQuestion: "What kind of project are you looking to build (for example, a marketing website, web app, mobile app, or brand asset)?",
  },
  {
    key: "pages_screens",
    id: "decision-pages-screens",
    label: "Pages or screens",
    defaultPriority: "blocker",
    defaultQuestion: "How many pages or screens should be included, and what are their main sections?",
  },
  {
    key: "core_features",
    id: "decision-core-features",
    label: "Core features",
    defaultPriority: "blocker",
    defaultQuestion: "Which specific features or user actions are required for the first release?",
  },
  {
    key: "content_provider",
    id: "decision-content-provider",
    label: "Content provider",
    defaultPriority: "important",
    defaultQuestion: "Who will supply the written copy, logo, and images, and when will they be ready?",
  },
  {
    key: "design_direction",
    id: "decision-design-direction",
    label: "Design direction",
    defaultPriority: "important",
    defaultQuestion: "Do you have existing brand guidelines or 2-3 reference examples whose look and feel fit what you want?",
  },
  {
    key: "deadline",
    id: "decision-deadline",
    label: "Deadline",
    defaultPriority: "blocker",
    defaultQuestion: "What target date do you need the finished work launched or delivered by?",
  },
  {
    key: "budget",
    id: "decision-budget",
    label: "Budget",
    defaultPriority: "blocker",
    defaultQuestion: "What budget range and currency have you set aside for this project?",
  },
  {
    key: "platform_tech",
    id: "decision-platform-tech",
    label: "Platform or technology",
    defaultPriority: "important",
    defaultQuestion: "Do you have a preferred platform or technology (such as WordPress, Shopify, iOS/Android, or a custom build)?",
  },
  {
    key: "hosting_domain",
    id: "decision-hosting-domain",
    label: "Hosting and domain",
    defaultPriority: "nice",
    defaultQuestion: "Do you already own a domain name and hosting account, or should setup be part of this scope?",
  },
  {
    key: "revision_rounds",
    id: "decision-revision-rounds",
    label: "Revision rounds",
    defaultPriority: "important",
    defaultQuestion: "How many rounds of feedback and revisions would you like included in the scope?",
  },
  {
    key: "definition_of_done",
    id: "decision-definition-of-done",
    label: "Definition of done",
    defaultPriority: "blocker",
    defaultQuestion: "What final deliverables or milestones mark the project as complete and ready for sign-off?",
  },
  {
    key: "approver",
    id: "decision-approver",
    label: "Decision-maker or approver",
    defaultPriority: "important",
    defaultQuestion: "Who will review deliverables and give final sign-off on behalf of your team?",
  },
];

export type FilterStatus = "all" | Status;
export type WorkspaceTab = "brief" | "checklist" | "questions";
export type ThemeMode = "light" | "dark";

export interface SamplePreset {
  id: string;
  name: string;
  text: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "vague-website",
    name: "Vague website",
    text: "Build a modern website quickly. Needs a contact form and it should look professional.",
  },
  {
    id: "mobile-app",
    name: "Mobile app",
    text: "Hi, I need a simple mobile app for my restaurant. Customers should be able to order food. Launch by 15 January. Budget is 40k. I will send the logo and menu photos.",
  },
  {
    id: "logo-design",
    name: "Logo design",
    text: "Need a logo for my startup ASAP. Something clean and minimal like Apple. Two revisions are fine.",
  },
];
