import assert from "node:assert/strict";
import test from "node:test";
import { analyzeRequest } from "./analyze.ts";
import { formatQuestionsWhatsApp } from "./copyFormats.ts";
import { computeReadiness } from "./readiness.ts";
import { SAMPLE_PRESETS, TRACKED_DECISIONS, type ClientQuestion, type ReviewItem } from "./types.ts";
import { verifyQuotes } from "./verifyQuotes.ts";

function makeItem(overrides: Partial<ReviewItem>): ReviewItem {
  return {
    id: "decision-project-type",
    category: "decision",
    label: "Project type",
    status: "confirmed",
    quote: null,
    quoteStart: null,
    quoteEnd: null,
    quoteVerified: false,
    reason: "Test reason",
    value: null,
    source: "client_text",
    ...overrides,
  };
}

test("1. verifyQuotes confirms verbatim quote and computes exact offsets", () => {
  const original = "Build a website with a contact form.";
  const [verified] = verifyQuotes(original, [
    makeItem({
      quote: "contact form",
      value: "Contact form",
      status: "confirmed",
    }),
  ]);

  assert.equal(verified.status, "confirmed");
  assert.equal(verified.quoteVerified, true);
  assert.equal(verified.quote, "contact form");
  assert.equal(verified.quoteStart, 23);
  assert.equal(verified.quoteEnd, 35);
  assert.equal(original.slice(verified.quoteStart!, verified.quoteEnd!), "contact form");
});

test("2. verifyQuotes downgrades unverifiable confirmed quote to unclear with null quote and value", () => {
  const original = "Need a website for my bakery.";
  const [downgraded] = verifyQuotes(original, [
    makeItem({
      id: "decision-budget",
      label: "Budget",
      status: "confirmed",
      quote: "$5,000",
      value: "$5,000",
    }),
  ]);

  assert.equal(downgraded.status, "unclear");
  assert.equal(downgraded.quoteVerified, false);
  assert.equal(downgraded.quote, null);
  assert.equal(downgraded.quoteStart, null);
  assert.equal(downgraded.quoteEnd, null);
  assert.equal(downgraded.value, null);
  assert.equal(downgraded.reason, "Quote could not be verified in the original text");
});

test("3. verifyQuotes matches a whitespace-differing quote case-insensitively", () => {
  const original = "We want a   Contact\nForm on the homepage.";
  const [matched] = verifyQuotes(original, [
    makeItem({
      id: "decision-core-features",
      label: "Core features",
      status: "confirmed",
      quote: "contact form",
      value: "Contact form",
    }),
  ]);

  assert.equal(matched.status, "confirmed");
  assert.equal(matched.quoteVerified, true);
  assert.equal(matched.quote, "Contact\nForm");
  assert.equal(matched.quoteStart, 12);
  assert.equal(matched.quoteEnd, 24);
});

test("4. computeReadiness returns 0/12 Not ready to start when all 12 decisions are missing or unclear", () => {
  const items: ReviewItem[] = TRACKED_DECISIONS.map((d, idx) =>
    makeItem({
      id: d.id,
      label: d.label,
      status: idx % 2 === 0 ? "missing" : "unclear",
      quote: idx % 2 === 0 ? null : "soon",
      quoteVerified: idx % 2 !== 0,
      value: null,
    })
  );

  const result = computeReadiness(items);
  assert.equal(result.settledCount, 0);
  assert.equal(result.total, 12);
  assert.equal(result.band, "not_ready");
  assert.equal(result.bandLabel, "Not ready to start");
});

test("5. computeReadiness returns 12/12 Ready to start when all 12 decisions are client-confirmed (and excludes user edits)", () => {
  const allConfirmed: ReviewItem[] = TRACKED_DECISIONS.map((d) =>
    makeItem({
      id: d.id,
      label: d.label,
      status: "confirmed",
      quote: "confirmed",
      quoteVerified: true,
      value: "Confirmed value",
      source: "client_text",
    })
  );

  const ready = computeReadiness(allConfirmed);
  assert.equal(ready.settledCount, 12);
  assert.equal(ready.total, 12);
  assert.equal(ready.band, "ready");
  assert.equal(ready.bandLabel, "Ready to start");

  // User override must not count as client-confirmed
  const withUserEdit = allConfirmed.map((item, i) =>
    i === 0 ? { ...item, source: "user_edit" as const } : item
  );
  const editedResult = computeReadiness(withUserEdit);
  assert.equal(editedResult.settledCount, 11);
});

test("6. formatQuestionsWhatsApp outputs friendly greeting, numbered included questions, thank-you, and no markdown symbols", () => {
  const questions: ClientQuestion[] = [
    {
      id: "q-1",
      text: "How many pages should the website include?",
      priority: "blocker",
      resolvesItemId: "decision-pages-screens",
      included: true,
    },
    {
      id: "q-2",
      text: "This excluded question should not appear.",
      priority: "important",
      resolvesItemId: "decision-budget",
      included: false,
    },
    {
      id: "q-3",
      text: "What target date do you need the site launched by?",
      priority: "blocker",
      resolvesItemId: "decision-deadline",
      included: true,
    },
  ];

  const output = formatQuestionsWhatsApp(questions);
  assert.match(output, /^Hi!/);
  assert.match(output, /1\. How many pages should the website include\?/);
  assert.match(output, /2\. What target date do you need the site launched by\?/);
  assert.doesNotMatch(output, /excluded question/i);
  assert.match(output, /Thank you!/);
  assert.doesNotMatch(output, /[*_`#]/);
});

test("7. analyzeRequest on Preset 1 yields verified quotes for Confirmed and Unclear items", async () => {
  const result = await analyzeRequest(SAMPLE_PRESETS[0].text);
  const confirmed = result.items.filter((i) => i.status === "confirmed");
  const unclear = result.items.filter((i) => i.status === "unclear");
  const missing = result.items.filter((i) => i.status === "missing");

  assert.ok(confirmed.length >= 1, "Expected at least 1 confirmed item");
  assert.ok(unclear.length >= 3, "Expected at least 3 unclear items");
  assert.ok(missing.length >= 5, "Expected multiple missing items");

  for (const item of [...confirmed, ...unclear]) {
    assert.equal(item.quoteVerified, true, `Expected verified quote for ${item.label}`);
    assert.ok(item.quote && item.quote.length > 0);
  }
});

test("8. analyzeRequest extracts detailed specifications including hex colors, dates, hosting, and approver", async () => {
  const detailedRequest = `PROJECT SUMMARY
- Project type: Website [Confirmed]
- Platform: WordPress [Confirmed]

DELIVERABLES
- Pages: 5 pages: Home, About, Services, Gallery and Contact [Confirmed]

FEATURES
- Online appointment booking form [Confirmed]
- Gallery of up to 12 photos [Confirmed]

CONSTRAINTS
- Budget: Rs 35,000 [Confirmed]
- Revision rounds: Two rounds of revisions [Confirmed]
- Design direction: dark blue #1E3A8A and white; Inter font [Confirmed]

DATES AND DEADLINES
- Launch deadline: 20 January [Confirmed]
- Content delivery: 5 January [Confirmed]

RESPONSIBILITIES
- Content provider: Client sends all text and photos by 5 January [Confirmed]
- Hosting and domain: existing domain smilecare.in, hosting already in place [Confirmed]
- Approver: Dr. Meena [Confirmed]`;

  const result = await analyzeRequest(detailedRequest);
  const byId = new Map(result.items.map((item) => [item.id, item]));

  assert.equal(byId.get("decision-project-type")?.status, "confirmed");
  assert.equal(byId.get("decision-platform-tech")?.status, "confirmed");
  assert.equal(byId.get("decision-pages-screens")?.status, "confirmed");
  assert.equal(byId.get("decision-core-features")?.status, "confirmed");
  assert.equal(byId.get("decision-budget")?.status, "confirmed");
  assert.equal(byId.get("decision-revision-rounds")?.status, "confirmed");
  assert.equal(byId.get("decision-design-direction")?.status, "confirmed");
  assert.equal(byId.get("decision-deadline")?.status, "confirmed");
  assert.equal(byId.get("decision-content-provider")?.status, "confirmed");
  assert.equal(byId.get("decision-hosting-domain")?.status, "confirmed");
  assert.equal(byId.get("decision-approver")?.status, "confirmed");
  // Definition of done was not stated, so it must stay missing ("To be confirmed")
  assert.equal(byId.get("decision-definition-of-done")?.status, "missing");

  const readiness = computeReadiness(result.items);
  assert.equal(readiness.settledCount, 11);
  assert.equal(readiness.band, "ready");
});

