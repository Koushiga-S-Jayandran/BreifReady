import type { BriefSection } from "./brief";
import type { ChecklistEntry, ClientQuestion } from "./types";

/**
 * Formats the structured brief as plain text with section headings.
 */
export function formatBriefPlainText(sections: BriefSection[]): string {
  const blocks: string[] = [];

  for (const section of sections) {
    if (section.rows.length === 0) continue;
    const lines = [section.title.toUpperCase()];
    for (const row of section.rows) {
      const statusTag =
        row.source === "user_edit"
          ? "[Edited by you]"
          : row.status === "confirmed"
            ? "[Confirmed]"
            : "[To be confirmed]";
      lines.push(`- ${row.label}: ${row.value} ${statusTag}`);
    }
    blocks.push(lines.join("\n"));
  }

  return blocks.join("\n\n");
}

/**
 * Formats the structured brief as clean Markdown.
 */
export function formatBriefMarkdown(sections: BriefSection[]): string {
  const blocks: string[] = ["# Project Brief (Draft)"];

  for (const section of sections) {
    if (section.rows.length === 0) continue;
    const lines = [`## ${section.title}`];
    for (const row of section.rows) {
      const statusTag =
        row.source === "user_edit"
          ? "Edited by you"
          : row.status === "confirmed"
            ? "Confirmed"
            : "To be confirmed";
      const quoteSuffix = row.quote ? ` — _"${row.quote}"_` : "";
      lines.push(`- **${row.label}:** ${row.value} (${statusTag})${quoteSuffix}`);
    }
    blocks.push(lines.join("\n"));
  }

  return blocks.join("\n\n");
}

/**
 * Formats checklist rows as plain text with [ ] and [x] markers.
 */
export function formatChecklistPlainText(
  entries: ChecklistEntry[],
  onlyGroup?: "confirmed" | "pending"
): string {
  const confirmed = entries.filter((e) => e.group === "confirmed");
  const pending = entries.filter((e) => e.group === "pending");

  const formatRow = (entry: ChecklistEntry) => `[${entry.checked ? "x" : " "}] ${entry.text}`;

  if (onlyGroup === "confirmed") {
    return ["Confirmed deliverables", ...confirmed.map(formatRow)].join("\n");
  }
  if (onlyGroup === "pending") {
    return ["Pending client decision", ...pending.map(formatRow)].join("\n");
  }

  const parts: string[] = [];
  if (confirmed.length > 0) {
    parts.push(["Confirmed deliverables", ...confirmed.map(formatRow)].join("\n"));
  }
  if (pending.length > 0) {
    parts.push(["Pending client decision", ...pending.map(formatRow)].join("\n"));
  }
  return parts.join("\n\n");
}

/**
 * Formats included client questions as a numbered plain-text list.
 */
export function formatQuestionsPlainText(questions: ClientQuestion[]): string {
  const included = questions.filter((q) => q.included && q.text.trim().length > 0);
  if (included.length === 0) return "";
  return included.map((q, index) => `${index + 1}. ${q.text.trim()}`).join("\n");
}

/**
 * Formats included client questions for WhatsApp or chat:
 * friendly greeting line, numbered questions, short thank-you, zero markdown symbols.
 */
export function formatQuestionsWhatsApp(questions: ClientQuestion[]): string {
  const included = questions.filter((q) => q.included && q.text.trim().length > 0);
  if (included.length === 0) return "";

  const numbered = included.map((q, index) => `${index + 1}. ${q.text.trim()}`).join("\n");

  return [
    "Hi! Thanks for sharing your project details. Before I put together a clear scope and quote, could you confirm a few quick points?",
    "",
    numbered,
    "",
    "Thank you! Once you share these, I will send over the next steps.",
  ].join("\n");
}
