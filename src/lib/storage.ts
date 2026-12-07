import type { AnalysisResult, ChecklistEntry, ThemeMode, WorkspaceTab } from "./types";

export const DRAFT_STORAGE_KEY = "briefready.draft.v1";
export const THEME_STORAGE_KEY = "briefready.theme";

export interface PersistedDraft {
  requestText: string;
  analysis: AnalysisResult | null;
  checklist: ChecklistEntry[];
  activeTab: WorkspaceTab;
}

export function loadDraftFromStorage(): PersistedDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedDraft>;
    if (!parsed || typeof parsed !== "object") return null;

    const requestText = typeof parsed.requestText === "string" ? parsed.requestText : "";
    const analysis = parsed.analysis && typeof parsed.analysis === "object" ? parsed.analysis : null;
    const checklist = Array.isArray(parsed.checklist) ? parsed.checklist : [];
    const activeTab: WorkspaceTab =
      parsed.activeTab === "brief" || parsed.activeTab === "checklist" || parsed.activeTab === "questions"
        ? parsed.activeTab
        : "brief";

    if (!requestText && !analysis && checklist.length === 0) {
      return null;
    }

    return {
      requestText,
      analysis,
      checklist,
      activeTab,
    };
  } catch {
    return null;
  }
}

export function saveDraftToStorage(draft: PersistedDraft): void {
  if (typeof window === "undefined") return;
  try {
    if (!draft.requestText && !draft.analysis && draft.checklist.length === 0) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearDraftFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}

export function loadInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function saveTheme(theme: ThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
