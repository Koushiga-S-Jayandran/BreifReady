import { detectVagueTerms } from "./lexicon";
import {
  TRACKED_DECISIONS,
  type AnalysisResult,
  type ClientQuestion,
  type DecisionKey,
  type Priority,
  type ReviewItem,
} from "./types";
import { normalizeRequestText, verifyQuotes } from "./verifyQuotes";

const PRIORITY_RANK: Record<Priority, number> = {
  blocker: 0,
  important: 1,
  nice: 2,
};

interface DecisionMatch {
  status: "confirmed" | "unclear";
  quote: string;
  value: string | null;
  reason: string;
}

function matchFirst(text: string, patterns: RegExp[]): RegExpExecArray | null {
  for (const pattern of patterns) {
    const flags = pattern.flags.includes("i") ? pattern.flags : `${pattern.flags}i`;
    const re = new RegExp(pattern.source, flags.replace("g", ""));
    const match = re.exec(text);
    if (match) return match;
  }
  return null;
}

function cleanSnippet(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

function titleCaseFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Deterministic rule-based extraction for the 12 tracked decisions.
 * Status rules:
 * - Confirmed: explicitly and measurably stated by client; direct quote required.
 * - Unclear: topic mentioned with vague/non-measurable wording; direct quote required.
 * - Missing: topic not mentioned at all; quote is null.
 */
function extractDecision(key: DecisionKey, text: string): DecisionMatch | null {
  switch (key) {
    case "project_type": {
      const m = matchFirst(text, [
        /\b(e-?commerce\s+(?:website|store|app|platform)|online\s+store|landing\s+page|web\s+app(?:lication)?|mobile\s+app(?:lication)?|brand\s+identity|logo|website|app)\b/i,
      ]);
      if (!m) return null;
      const raw = cleanSnippet(m[0]);
      const normalized = raw.toLowerCase();
      if (normalized === "app") {
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: "'app' could mean a web application or a native iOS/Android mobile app.",
        };
      }
      const labelMap: Record<string, string> = {
        logo: "Logo design",
        website: "Website",
        "mobile app": "Mobile app",
        "mobile application": "Mobile app",
        "web app": "Web application",
        "web application": "Web application",
        "landing page": "Landing page",
        "online store": "Online store",
        "brand identity": "Brand identity",
      };
      return {
        status: "confirmed",
        quote: raw,
        value: labelMap[normalized] ?? titleCaseFirst(raw),
        reason: `Client explicitly requested a ${raw.toLowerCase()}.`,
      };
    }

    case "pages_screens": {
      const explicit = matchFirst(text, [
        /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(pages?|screens?|views?|tabs?)(?:\s*:\s*[^.\n\[]+)?/i,
        /\b(home\s*,\s*about(?:\s*,\s*and)?\s*contact|home\s+and\s+contact)\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: titleCaseFirst(raw),
          reason: `Explicit scope count stated ("${raw}").`,
        };
      }
      const vague = matchFirst(text, [
        /\b(a\s+few|some|several|many|multiple)\s+(pages?|screens?|views?|sections?)\b/i,
      ]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not give an exact number of pages or screens.`,
        };
      }
      return null;
    }

    case "core_features": {
      const featurePatterns: Array<{ regex: RegExp; label: string }> = [
        { regex: /\bcontact\s+form\b/i, label: "Contact form" },
        { regex: /\border\s+food\b/i, label: "Food ordering" },
        { regex: /\bfood\s+ordering\b/i, label: "Food ordering" },
        { regex: /\bonline\s+ordering\b/i, label: "Online ordering" },
        { regex: /\b(?:user\s+)?(?:login|sign[- ]?in|authentication|accounts?)\b/i, label: "User login" },
        { regex: /\b(?:payment|checkout|stripe|paypal|razorpay)\b/i, label: "Payment checkout" },
        {
          regex: /\b(?:online\s+)?(?:appointment\s+booking(?:\s+form)?|(?:booking|appointment|reservation)s?(?:\s+form)?)\b/i,
          label: "Appointment booking",
        },
        { regex: /\bgallery(?:\s+of\s+up\s+to\s+\d+\s+photos?)?\b/i, label: "Photo gallery" },
        { regex: /\b(?:blog|news\s+section)\b/i, label: "Blog" },
        { regex: /\b(?:shop|store|shopping\s+cart|cart)\b/i, label: "Store / cart" },
        { regex: /\bdashboard\b/i, label: "Dashboard" },
        { regex: /\bsearch\b/i, label: "Search" },
        { regex: /\bnewsletter\b/i, label: "Newsletter signup" },
        { regex: /\b(?:chat|messaging)\b/i, label: "Messaging / chat" },
      ];

      const matchedQuotes: string[] = [];
      const matchedLabels: string[] = [];
      for (const fp of featurePatterns) {
        const m = fp.regex.exec(text);
        if (m) {
          matchedQuotes.push(cleanSnippet(m[0]));
          if (!matchedLabels.includes(fp.label)) matchedLabels.push(fp.label);
        }
      }

      if (matchedQuotes.length > 0) {
        return {
          status: "confirmed",
          quote: matchedQuotes[0],
          value: matchedLabels.join(", "),
          reason: `Named feature requirement found: ${matchedLabels.join(", ")}.`,
        };
      }

      const vagueFeature = matchFirst(text, [
        /\b(basic\s+features|standard\s+features|some\s+features|like\s+Amazon)\b/i,
      ]);
      if (vagueFeature) {
        const raw = cleanSnippet(vagueFeature[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not list the concrete features needed for the build.`,
        };
      }
      return null;
    }

    case "content_provider": {
      const explicit = matchFirst(text, [
        /\b(?:i|we)\s+(?:will|'ll|can)\s+(?:send|provide|supply|write|share|upload)\s+[^.!?\n\[]+/i,
        /\bclient\s+(?:will\s+(?:send|provide|supply|write|share|upload)|sends|provides|supplies|writes|shares|uploads)\s+[^.!?\n\[]+/i,
        /\b(?:you|team|agency|designer|writer)\s+(?:will|should|need\s+to)\s+(?:write|provide|supply|create)\s+(?:the\s+)?(?:copy|content|text|photos|images)[^.!?\n\[]*/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: "Content responsibility is explicitly assigned in the request.",
        };
      }
      return null;
    }

    case "design_direction": {
      const explicit = matchFirst(text, [
        /\b(?:[a-z]+\s+)*#[0-9a-f]{3,8}[^.\n\[]*/i,
        /\b(?:brand\s+guidelines|style\s+guide|figma\s+file|using\s+colors?\s+#?[a-z0-9]+)[^.\n\[]*/i,
        /\b[A-Z][a-z]+\s+font\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: "Client provided explicit visual colors, typography, or brand guidelines.",
        };
      }

      const vagueCompound = matchFirst(text, [
        /\b(?:clean\s+and\s+minimal\s+like\s+[A-Z][a-z]+|modern|minimal|clean|simple|beautiful|nice|attractive|engaging|like\s+Apple|like\s+Amazon|similar\s+to\s+[^.!?\n]+)\b/i,
      ]);
      if (vagueCompound) {
        const raw = cleanSnippet(vagueCompound[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" is subjective without concrete visual references, colors, or brand guidelines.`,
        };
      }
      return null;
    }

    case "deadline": {
      const explicit = matchFirst(text, [
        /\b(?:launch\s+deadline|deadline|target\s+launch|due\s+date)\s*:\s*(?:\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i,
        /\b(?:by|before|until|launch(?:ing)?\s+by|due)\s+(?:\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/i,
        /\bin\s+\d+\s+(?:days?|weeks?|months?)\b/i,
        /\bwithin\s+\d+\s+(?:days?|weeks?|months?)\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: titleCaseFirst(raw),
          reason: `Specific target date or timeframe stated ("${raw}").`,
        };
      }

      const vague = matchFirst(text, [
        /\b(as\s+soon\s+as\s+possible|asap|quickly|urgent|soon|fast)\b/i,
      ]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not specify a calendar date or measurable timeframe.`,
        };
      }
      return null;
    }

    case "budget": {
      const explicit = matchFirst(text, [
        /(?:[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[km])?|\b(?:rs\.?|inr|usd|eur|gbp)\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[km])?|\b\d+(?:\.\d+)?\s?k\b)/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: `Explicit budget figure provided ("${raw}").`,
        };
      }

      const vague = matchFirst(text, [
        /\b(low\s+budget|small\s+budget|tight\s+budget|flexible\s+budget|affordable|cheap|reasonable\s+(?:price|budget))\b/i,
      ]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not give a numeric budget range or currency.`,
        };
      }
      return null;
    }

    case "platform_tech": {
      const explicit = matchFirst(text, [
        /\b(wordpress|shopify|webflow|squarespace|wix|react(?:\s+native)?|next\.?js|flutter|ios\s+and\s+android|android\s+and\s+ios|ios|android|svg\s+and\s+png)\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: titleCaseFirst(raw),
          reason: `Specific platform or technology named ("${raw}").`,
        };
      }

      const vague = matchFirst(text, [/\b(mobile\s+app)\b/i]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not specify iOS, Android, or cross-platform delivery.`,
        };
      }
      return null;
    }

    case "hosting_domain": {
      const explicit = matchFirst(text, [
        /\bexisting\s+domain\s+[a-z0-9.-]+\.[a-z]{2,}(?:,\s*hosting\s+(?:already\s+in\s+place|ready|included|provided))?/i,
        /\b(?:hosted\s+on|using)\s+(vercel|netlify|aws|cloudflare|godaddy|namecheap|bluehost)\b/i,
        /\b(?:i|we)\s+(?:already\s+)?have\s+(?:a\s+)?(?:domain|hosting)[^.!?\n\[]*/i,
        /\bhosting\s+(?:already\s+in\s+place|is\s+ready|already\s+set\s+up)\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: "Hosting or domain setup was explicitly addressed.",
        };
      }

      const vague = matchFirst(text, [/\b(hosting|domain)\b/i]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `Mentions "${raw}" without stating ownership, credentials, or provider.`,
        };
      }
      return null;
    }

    case "revision_rounds": {
      const explicit = matchFirst(text, [
        /\b(\d+|one|two|three|four|five)\s+(?:rounds?\s+of\s+)?revisions?\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: titleCaseFirst(raw),
          reason: `Explicit revision allowance stated ("${raw}").`,
        };
      }

      const vague = matchFirst(text, [
        /\b(a\s+few\s+revisions?|some\s+revisions?|unlimited\s+revisions?|revisions?)\b/i,
      ]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not set a bounded number of feedback rounds.`,
        };
      }
      return null;
    }

    case "definition_of_done": {
      const explicit = matchFirst(text, [
        /\b(?:deployed\s+to\s+production|live\s+on\s+our\s+domain|final\s+source\s+files|vector\s+files\s+delivered|signed\s+off)\b/i,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: "Completion criteria explicitly described.",
        };
      }

      const vague = matchFirst(text, [
        /\b(look\s+professional|professional|ready\s+to\s+go|complete)\b/i,
      ]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        const quote = raw.toLowerCase() === "look professional" ? "professional" : raw;
        return {
          status: "unclear",
          quote,
          value: null,
          reason: `"${quote}" is subjective and defines no measurable acceptance criteria.`,
        };
      }
      return null;
    }

    case "approver": {
      const explicit = matchFirst(text, [
        /\b(?:approver|decision[- ]?maker)\s*:\s*[^.\n\[]+/i,
        /\b(?:approved|signed\s+off)\s+by\s+[^.\n\[]+/i,
        /\b(?:[A-Z][a-z]+\s+will\s+approve|final\s+sign[- ]?off\s+by\s+[^.!?\n\[]+|i\s+am\s+the\s+decision[- ]?maker)\b/,
      ]);
      if (explicit) {
        const raw = cleanSnippet(explicit[0]);
        return {
          status: "confirmed",
          quote: raw,
          value: raw,
          reason: "Approver or sign-off owner is named.",
        };
      }

      const vague = matchFirst(text, [/\b(our\s+team|stakeholders|management|board)\s+will\s+review\b/i]);
      if (vague) {
        const raw = cleanSnippet(vague[0]);
        return {
          status: "unclear",
          quote: raw,
          value: null,
          reason: `"${raw}" does not name the single person who gives final approval.`,
        };
      }
      return null;
    }
  }
}

/**
 * Extracts extra explicit deliverables, features, constraints, dates, and responsibilities
 * found in the request beyond the 12 core decision cards.
 */
function extractExtraItems(text: string): ReviewItem[] {
  const extras: ReviewItem[] = [];

  const featureMap: Array<{ regex: RegExp; id: string; label: string; category: ReviewItem["category"] }> = [
    { regex: /\bcontact\s+form\b/i, id: "extra-feature-contact-form", label: "Contact form", category: "feature" },
    { regex: /\border\s+food\b/i, id: "extra-feature-food-ordering", label: "Food ordering flow", category: "feature" },
    { regex: /\b(?:user\s+)?(?:login|sign[- ]?in)\b/i, id: "extra-feature-login", label: "User login", category: "feature" },
    { regex: /\b(?:payment|checkout|stripe|paypal)\b/i, id: "extra-feature-payment", label: "Payment checkout", category: "feature" },
    {
      regex: /\b(?:online\s+)?(?:appointment\s+booking(?:\s+form)?|(?:booking|appointment|reservation)s?(?:\s+form)?)\b/i,
      id: "extra-feature-booking",
      label: "Appointment booking",
      category: "feature",
    },
    { regex: /\bgallery(?:\s+of\s+up\s+to\s+\d+\s+photos?)?\b/i, id: "extra-feature-gallery", label: "Photo gallery", category: "feature" },
    { regex: /\bblog\b/i, id: "extra-feature-blog", label: "Blog", category: "feature" },
    { regex: /\bdashboard\b/i, id: "extra-feature-dashboard", label: "Dashboard", category: "feature" },
    { regex: /\b(?:a\s+logo|brand\s+logo)\b/i, id: "extra-deliverable-logo", label: "Primary logo deliverable", category: "deliverable" },
  ];

  for (const item of featureMap) {
    const m = item.regex.exec(text);
    if (m) {
      const q = cleanSnippet(m[0]);
      extras.push({
        id: item.id,
        category: item.category,
        label: item.label,
        status: "confirmed",
        quote: q,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        reason: `Explicitly requested in the client message ("${q}").`,
        value: item.label,
        source: "client_text",
      });
    }
  }

  const respMatch =
    /\b(?:(?:i|we)\s+(?:will|'ll|can)\s+(?:send|provide|supply|write|share|upload)|client\s+(?:will\s+(?:send|provide|supply|write|share|upload)|sends|provides|supplies|writes|shares|uploads))\s+[^.!?\n\[]+/i.exec(
      text
    );
  if (respMatch) {
    const q = cleanSnippet(respMatch[0]);
    extras.push({
      id: "extra-responsibility-client-assets",
      category: "responsibility",
      label: "Client-supplied assets",
      status: "confirmed",
      quote: q,
      quoteStart: null,
      quoteEnd: null,
      quoteVerified: false,
      reason: "Client committed to providing these materials.",
      value: q,
      source: "client_text",
    });
  }

  const dateMatch =
    /\b(?:(?:launch\s+deadline|deadline|target\s+launch|due\s+date)\s*:\s*|(?:by|before|launch(?:ing)?\s+by)\s+)(?:\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?|\d{4}-\d{2}-\d{2})\b/i.exec(
      text
    );
  if (dateMatch) {
    const q = cleanSnippet(dateMatch[0]);
    extras.push({
      id: "extra-date-target-launch",
      category: "date",
      label: "Target launch date",
      status: "confirmed",
      quote: q,
      quoteStart: null,
      quoteEnd: null,
      quoteVerified: false,
      reason: "Explicit launch milestone stated by client.",
      value: titleCaseFirst(q),
      source: "client_text",
    });
  }

  return extras;
}

/**
 * Generates a polite, specific, non-leading question for an unclear or missing ReviewItem.
 */
export function createQuestionForItem(item: ReviewItem): ClientQuestion {
  const meta = TRACKED_DECISIONS.find((d) => d.id === item.id);
  const priority: Priority = meta?.defaultPriority ?? (item.category === "constraint" || item.category === "date" ? "blocker" : "important");

  let text = meta?.defaultQuestion;
  if (!text) {
    text = item.quote
      ? `You mentioned "${item.quote}" for ${item.label.toLowerCase()} — could you share specific requirements or examples for this?`
      : `Could you clarify your expectations for ${item.label.toLowerCase()}?`;
  } else if (item.status === "unclear" && item.quote) {
    if (item.id === "decision-pages-screens") {
      text = `You mentioned "${item.quote}" — how many exact pages or screens do you need, and which ones?`;
    } else if (item.id === "decision-deadline") {
      text = `You mentioned "${item.quote}" — what specific calendar date are you aiming to launch by?`;
    } else if (item.id === "decision-design-direction") {
      text = `You described the style as "${item.quote}" — could you share 2-3 reference examples or brand guidelines you want us to follow?`;
    } else if (item.id === "decision-platform-tech") {
      text = `For the ${item.quote.toLowerCase()}, do you need iOS, Android, or both platforms?`;
    } else if (item.id === "decision-definition-of-done") {
      text = `What measurable deliverables or sign-off checks will show the work is complete and ready to launch?`;
    }
  }

  return {
    id: `q-${item.id}`,
    text,
    priority,
    resolvesItemId: item.id,
    included: true,
  };
}

/**
 * Primary analysis entry point.
 * Implemented as a deterministic mock analyzer; UI relies strictly on this async signature
 * so a real server API (POST /api/analyze) can replace the implementation later without UI changes.
 */
export async function analyzeRequest(text: string): Promise<AnalysisResult> {
  const originalText = normalizeRequestText(text);

  // Simulate realistic 700-1200ms network latency so loading states are testable
  const delayMs = 750 + Math.min(400, Math.floor((originalText.length % 400)));
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  // Dev-only failure switch (?fail=1 in URL) for verifying Error state
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("fail") === "1") {
      throw new Error("Simulated analysis failure (?fail=1)");
    }
  }

  const rawItems: ReviewItem[] = TRACKED_DECISIONS.map((meta) => {
    const match = extractDecision(meta.key, originalText);
    if (!match) {
      return {
        id: meta.id,
        category: "decision",
        label: meta.label,
        status: "missing",
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quoteVerified: false,
        reason: `${meta.label} is not mentioned in the client's request.`,
        value: null,
        source: "client_text",
      };
    }

    return {
      id: meta.id,
      category: "decision",
      label: meta.label,
      status: match.status,
      quote: match.quote,
      quoteStart: null,
      quoteEnd: null,
      quoteVerified: false,
      reason: match.reason,
      value: match.status === "confirmed" ? match.value : null,
      source: "client_text",
    };
  });

  const extraItems = extractExtraItems(originalText);
  const items = verifyQuotes(originalText, [...rawItems, ...extraItems]);
  const vagueTerms = detectVagueTerms(originalText);

  // Build prioritized client questions from unclear/missing tracked decisions (max 8)
  const decisionUnresolved = items.filter(
    (item) => item.category === "decision" && (item.status === "missing" || item.status === "unclear")
  );

  const questions = decisionUnresolved
    .map(createQuestionForItem)
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
    .slice(0, 8);

  return {
    originalText,
    items,
    vagueTerms,
    questions,
  };
}
