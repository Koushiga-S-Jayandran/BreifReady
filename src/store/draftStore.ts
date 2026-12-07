import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from "react";
import { analyzeRequest, createQuestionForItem } from "../lib/analyze";
import { buildInitialChecklist } from "../lib/brief";
import {
  clearDraftFromStorage,
  loadDraftFromStorage,
  loadInitialTheme,
  saveDraftToStorage,
  saveTheme,
} from "../lib/storage";
import type {
  AnalysisResult,
  ChecklistEntry,
  ClientQuestion,
  FilterStatus,
  ThemeMode,
  WorkspaceTab,
} from "../lib/types";
import { normalizeRequestText } from "../lib/verifyQuotes";

export interface DraftState {
  requestText: string;
  isEditingRequest: boolean;
  isAnalyzing: boolean;
  analyzeError: string | null;
  validationMessage: string | null;
  analysis: AnalysisResult | null;
  checklist: ChecklistEntry[];
  filterStatus: FilterStatus;
  activeItemId: string | null;
  pulseRequestToken: number;
  focusCardToken: number;
  activeTab: WorkspaceTab;
  restoredBannerVisible: boolean;
  toastMessage: string | null;
  toastActionType: "undo-delete" | null;
  toastToken: number;
  lastDeletedQuestion: { question: ClientQuestion; index: number } | null;
  theme: ThemeMode;
}

type DraftAction =
  | { type: "SET_REQUEST_TEXT"; text: string }
  | { type: "SET_VALIDATION_MESSAGE"; message: string | null }
  | { type: "SET_EDITING_REQUEST"; editing: boolean }
  | { type: "START_ANALYZE" }
  | { type: "ANALYZE_SUCCESS"; result: AnalysisResult }
  | { type: "ANALYZE_ERROR"; message: string }
  | { type: "SET_FILTER_STATUS"; status: FilterStatus }
  | { type: "SELECT_ITEM_IN_REQUEST"; itemId: string }
  | { type: "SELECT_ITEM_IN_REVIEW"; itemId: string }
  | { type: "CLEAR_ACTIVE_ITEM" }
  | { type: "UPDATE_REVIEW_ITEM"; itemId: string; label?: string; value?: string | null }
  | { type: "TOGGLE_QUESTION_FOR_ITEM"; itemId: string; forceInclude?: boolean }
  | { type: "ADD_VAGUE_TERM_QUESTION"; term: string; why: string }
  | { type: "ADD_QUESTION"; text: string }
  | { type: "UPDATE_QUESTION_TEXT"; questionId: string; text: string }
  | { type: "DELETE_QUESTION"; questionId: string }
  | { type: "UNDO_DELETE_QUESTION" }
  | { type: "TOGGLE_QUESTION_INCLUDED"; questionId: string }
  | { type: "MOVE_QUESTION"; questionId: string; direction: "up" | "down" }
  | { type: "REORDER_QUESTION"; draggedId: string; targetId: string }
  | { type: "TOGGLE_CHECKLIST_ENTRY"; entryId: string }
  | { type: "UPDATE_CHECKLIST_ENTRY"; entryId: string; text: string }
  | { type: "DELETE_CHECKLIST_ENTRY"; entryId: string }
  | { type: "ADD_CHECKLIST_ENTRY"; group: "confirmed" | "pending"; text: string }
  | { type: "SET_ACTIVE_TAB"; tab: WorkspaceTab }
  | { type: "DISMISS_RESTORED_BANNER" }
  | { type: "CLEAR_DRAFT" }
  | { type: "SHOW_TOAST"; message: string }
  | { type: "CLEAR_TOAST" }
  | { type: "TOGGLE_THEME" };

type QuestionVisualGroup = "blocker" | "important" | "nice" | "custom";

const GROUP_ORDER: QuestionVisualGroup[] = ["blocker", "important", "nice", "custom"];

function getQuestionGroup(question: ClientQuestion): QuestionVisualGroup {
  return question.section === "custom" ? "custom" : question.priority;
}

function getVisualOrderedQuestions(questions: ClientQuestion[]): ClientQuestion[] {
  return GROUP_ORDER.flatMap((group) =>
    questions.filter((q) => getQuestionGroup(q) === group)
  );
}

function createInitialState(): DraftState {
  const restored = loadDraftFromStorage();
  const theme = loadInitialTheme();

  if (restored) {
    return {
      requestText: restored.requestText,
      isEditingRequest: restored.analysis === null,
      isAnalyzing: false,
      analyzeError: null,
      validationMessage: null,
      analysis: restored.analysis,
      checklist: restored.checklist,
      filterStatus: "all",
      activeItemId: null,
      pulseRequestToken: 0,
      focusCardToken: 0,
      activeTab: restored.activeTab,
      restoredBannerVisible: true,
      toastMessage: null,
      toastActionType: null,
      toastToken: 0,
      lastDeletedQuestion: null,
      theme,
    };
  }

  return {
    requestText: "",
    isEditingRequest: true,
    isAnalyzing: false,
    analyzeError: null,
    validationMessage: null,
    analysis: null,
    checklist: [],
    filterStatus: "all",
    activeItemId: null,
    pulseRequestToken: 0,
    focusCardToken: 0,
    activeTab: "brief",
    restoredBannerVisible: false,
    toastMessage: null,
    toastActionType: null,
    toastToken: 0,
    lastDeletedQuestion: null,
    theme,
  };
}

function draftReducer(state: DraftState, action: DraftAction): DraftState {
  switch (action.type) {
    case "SET_REQUEST_TEXT":
      return {
        ...state,
        requestText: action.text,
        validationMessage: null,
        analyzeError: null,
      };

    case "SET_VALIDATION_MESSAGE":
      return {
        ...state,
        validationMessage: action.message,
      };

    case "SET_EDITING_REQUEST":
      return {
        ...state,
        isEditingRequest: action.editing,
      };

    case "START_ANALYZE":
      return {
        ...state,
        isAnalyzing: true,
        analyzeError: null,
        validationMessage: null,
      };

    case "ANALYZE_SUCCESS": {
      const checklist = buildInitialChecklist(action.result.items);
      return {
        ...state,
        requestText: action.result.originalText,
        isEditingRequest: false,
        isAnalyzing: false,
        analyzeError: null,
        analysis: action.result,
        checklist,
        filterStatus: "all",
        activeItemId: null,
        restoredBannerVisible: false,
        lastDeletedQuestion: null,
        toastActionType: null,
      };
    }

    case "ANALYZE_ERROR":
      return {
        ...state,
        isAnalyzing: false,
        analyzeError: action.message,
      };

    case "SET_FILTER_STATUS":
      return {
        ...state,
        filterStatus: action.status,
      };

    case "SELECT_ITEM_IN_REQUEST":
      return {
        ...state,
        activeItemId: action.itemId,
        pulseRequestToken: state.pulseRequestToken + 1,
      };

    case "SELECT_ITEM_IN_REVIEW":
      return {
        ...state,
        filterStatus: "all",
        activeItemId: action.itemId,
        focusCardToken: state.focusCardToken + 1,
      };

    case "CLEAR_ACTIVE_ITEM":
      return {
        ...state,
        activeItemId: null,
      };

    case "UPDATE_REVIEW_ITEM": {
      if (!state.analysis) return state;
      const items = state.analysis.items.map((item) => {
        if (item.id !== action.itemId) return item;
        const nextLabel = action.label !== undefined ? action.label : item.label;
        const nextValue = action.value !== undefined ? action.value : item.value;
        return {
          ...item,
          label: nextLabel,
          value: nextValue,
          source: "user_edit" as const,
        };
      });
      return {
        ...state,
        analysis: {
          ...state.analysis,
          items,
        },
      };
    }

    case "TOGGLE_QUESTION_FOR_ITEM": {
      if (!state.analysis) return state;
      const existing = state.analysis.questions.find((q) => q.resolvesItemId === action.itemId);
      if (existing) {
        const nextIncluded = action.forceInclude ? true : !existing.included;
        return {
          ...state,
          analysis: {
            ...state.analysis,
            questions: state.analysis.questions.map((q) =>
              q.id === existing.id ? { ...q, included: nextIncluded } : q
            ),
          },
          toastMessage: nextIncluded ? "Question included" : "Question excluded",
        };
      }

      const item = state.analysis.items.find((i) => i.id === action.itemId);
      if (!item) return state;
      const newQuestion = createQuestionForItem(item);
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: [...state.analysis.questions, newQuestion],
        },
        toastMessage: "Added to client questions",
      };
    }

    case "ADD_VAGUE_TERM_QUESTION": {
      if (!state.analysis) return state;
      const normalizedTerm = action.term.trim();
      const matchingItem = state.analysis.items.find(
        (i) =>
          i.status === "unclear" &&
          i.quote &&
          i.quote.toLowerCase().includes(normalizedTerm.toLowerCase())
      );

      if (matchingItem) {
        const existing = state.analysis.questions.find((q) => q.resolvesItemId === matchingItem.id);
        if (existing) {
          return {
            ...state,
            analysis: {
              ...state.analysis,
              questions: state.analysis.questions.map((q) =>
                q.id === existing.id ? { ...q, included: true } : q
              ),
            },
            toastMessage: "Question added",
          };
        }
        const created = createQuestionForItem(matchingItem);
        return {
          ...state,
          analysis: {
            ...state.analysis,
            questions: [...state.analysis.questions, created],
          },
          toastMessage: "Question added",
        };
      }

      const alreadyCustom = state.analysis.questions.find(
        (q) => q.text.toLowerCase().includes(`"${normalizedTerm.toLowerCase()}"`)
      );
      if (alreadyCustom) {
        return {
          ...state,
          analysis: {
            ...state.analysis,
            questions: state.analysis.questions.map((q) =>
              q.id === alreadyCustom.id ? { ...q, included: true } : q
            ),
          },
          toastMessage: "Question added",
        };
      }

      const customQuestion = {
        id: `q-vague-${Date.now()}`,
        text: `You mentioned "${normalizedTerm}" — could you clarify what specific outcome or example you have in mind?`,
        priority: "important" as const,
        resolvesItemId: state.analysis.items[0]?.id ?? "decision-design-direction",
        included: true,
      };
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: [...state.analysis.questions, customQuestion],
        },
        toastMessage: "Question added",
      };
    }

    case "ADD_QUESTION": {
      if (!state.analysis) return state;
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      const newQuestion: ClientQuestion = {
        id: `q-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: trimmed,
        priority: "important",
        resolvesItemId: "",
        included: true,
        source: "user_added",
        section: "custom",
      };
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: [...state.analysis.questions, newQuestion],
        },
        toastMessage: "Question added",
        toastActionType: null,
        toastToken: state.toastToken + 1,
      };
    }

    case "UPDATE_QUESTION_TEXT": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: state.analysis.questions.map((q) =>
            q.id === action.questionId ? { ...q, text: action.text } : q
          ),
        },
      };
    }

    case "DELETE_QUESTION": {
      if (!state.analysis) return state;
      const visualList = getVisualOrderedQuestions(state.analysis.questions);
      const index = visualList.findIndex((q) => q.id === action.questionId);
      if (index === -1) return state;
      const removed = visualList[index];
      const remaining = visualList.filter((q) => q.id !== action.questionId);
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: remaining,
        },
        lastDeletedQuestion: { question: removed, index },
        toastMessage: "Question deleted",
        toastActionType: "undo-delete",
        toastToken: state.toastToken + 1,
      };
    }

    case "UNDO_DELETE_QUESTION": {
      if (!state.analysis || !state.lastDeletedQuestion) return state;
      const list = [...state.analysis.questions];
      const insertAt = Math.min(state.lastDeletedQuestion.index, list.length);
      list.splice(insertAt, 0, state.lastDeletedQuestion.question);
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: list,
        },
        lastDeletedQuestion: null,
        toastMessage: "Question restored",
        toastActionType: null,
        toastToken: state.toastToken + 1,
      };
    }

    case "TOGGLE_QUESTION_INCLUDED": {
      if (!state.analysis) return state;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: state.analysis.questions.map((q) =>
            q.id === action.questionId ? { ...q, included: !q.included } : q
          ),
        },
      };
    }

    case "MOVE_QUESTION": {
      if (!state.analysis) return state;
      const list = getVisualOrderedQuestions(state.analysis.questions);
      const idx = list.findIndex((q) => q.id === action.questionId);
      if (idx === -1) return state;
      const targetIdx = action.direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return state;

      const moving = list[idx];
      const neighbor = list[targetIdx];
      const targetGroup = getQuestionGroup(neighbor);
      const updatedMoving: ClientQuestion =
        targetGroup === "custom"
          ? { ...moving, section: "custom" }
          : { ...moving, priority: targetGroup, section: "priority" };

      list[idx] = neighbor;
      list[targetIdx] = updatedMoving;
      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: list,
        },
      };
    }

    case "REORDER_QUESTION": {
      if (!state.analysis) return state;
      if (action.draggedId === action.targetId) return state;
      const list = getVisualOrderedQuestions(state.analysis.questions);
      const fromIdx = list.findIndex((q) => q.id === action.draggedId);
      const targetIdx = list.findIndex((q) => q.id === action.targetId);
      if (fromIdx === -1 || targetIdx === -1) return state;

      const targetItem = list[targetIdx];
      const targetGroup = getQuestionGroup(targetItem);
      const [removed] = list.splice(fromIdx, 1);
      const updatedMoved: ClientQuestion =
        targetGroup === "custom"
          ? { ...removed, section: "custom" }
          : { ...removed, priority: targetGroup, section: "priority" };
      list.splice(targetIdx, 0, updatedMoved);

      return {
        ...state,
        analysis: {
          ...state.analysis,
          questions: list,
        },
      };
    }

    case "TOGGLE_CHECKLIST_ENTRY":
      return {
        ...state,
        checklist: state.checklist.map((entry) =>
          entry.id === action.entryId ? { ...entry, checked: !entry.checked } : entry
        ),
      };

    case "UPDATE_CHECKLIST_ENTRY":
      return {
        ...state,
        checklist: state.checklist.map((entry) =>
          entry.id === action.entryId ? { ...entry, text: action.text } : entry
        ),
      };

    case "DELETE_CHECKLIST_ENTRY":
      return {
        ...state,
        checklist: state.checklist.filter((entry) => entry.id !== action.entryId),
      };

    case "ADD_CHECKLIST_ENTRY": {
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      const entryText =
        action.group === "pending" && !trimmed.toLowerCase().startsWith("to be confirmed:")
          ? `To be confirmed: ${trimmed}`
          : trimmed;
      return {
        ...state,
        checklist: [
          ...state.checklist,
          {
            id: `chk-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            group: action.group,
            text: entryText,
            checked: false,
            sourceItemId: null,
          },
        ],
      };
    }

    case "SET_ACTIVE_TAB":
      return {
        ...state,
        activeTab: action.tab,
      };

    case "DISMISS_RESTORED_BANNER":
      return {
        ...state,
        restoredBannerVisible: false,
      };

    case "CLEAR_DRAFT":
      clearDraftFromStorage();
      return {
        ...state,
        requestText: "",
        isEditingRequest: true,
        isAnalyzing: false,
        analyzeError: null,
        validationMessage: null,
        analysis: null,
        checklist: [],
        filterStatus: "all",
        activeItemId: null,
        activeTab: "brief",
        restoredBannerVisible: false,
        toastMessage: "Draft cleared",
        toastActionType: null,
        toastToken: state.toastToken + 1,
        lastDeletedQuestion: null,
      };

    case "SHOW_TOAST":
      return {
        ...state,
        toastMessage: action.message,
        toastActionType: null,
        toastToken: state.toastToken + 1,
      };

    case "CLEAR_TOAST":
      return {
        ...state,
        toastMessage: null,
        toastActionType: null,
        lastDeletedQuestion: null,
      };

    case "TOGGLE_THEME": {
      const nextTheme: ThemeMode = state.theme === "dark" ? "light" : "dark";
      saveTheme(nextTheme);
      return {
        ...state,
        theme: nextTheme,
      };
    }

    default:
      return state;
  }
}

interface DraftContextValue {
  state: DraftState;
  isEvidenceStale: boolean;
  setRequestText: (text: string) => void;
  runAnalysis: (overrideText?: string) => Promise<boolean>;
  setEditingRequest: (editing: boolean) => void;
  setFilterStatus: (status: FilterStatus) => void;
  selectItemInRequest: (itemId: string) => void;
  selectItemInReview: (itemId: string) => void;
  updateReviewItem: (itemId: string, patch: { label?: string; value?: string | null }) => void;
  toggleQuestionForItem: (itemId: string, forceInclude?: boolean) => void;
  addVagueTermQuestion: (term: string, why: string) => void;
  addQuestion: (text: string) => void;
  updateQuestionText: (questionId: string, text: string) => void;
  deleteQuestion: (questionId: string) => void;
  undoDeleteQuestion: () => void;
  toggleQuestionIncluded: (questionId: string) => void;
  moveQuestion: (questionId: string, direction: "up" | "down") => void;
  reorderQuestion: (draggedId: string, targetId: string) => void;
  toggleChecklistEntry: (entryId: string) => void;
  updateChecklistEntry: (entryId: string, text: string) => void;
  deleteChecklistEntry: (entryId: string) => void;
  addChecklistEntry: (group: "confirmed" | "pending", text: string) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  dismissRestoredBanner: () => void;
  clearDraft: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  toggleTheme: () => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

export function DraftProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(draftReducer, undefined, createInitialState);
  const analyzeCounterRef = useRef(0);

  // Sync Dark Bronze & Cream shell vs lighter --cream-2 variant on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "light") {
      root.classList.add("light-theme");
    } else {
      root.classList.remove("light-theme");
    }
  }, [state.theme]);

  // Persist draft to localStorage under briefready.draft.v1
  useEffect(() => {
    saveDraftToStorage({
      requestText: state.requestText,
      analysis: state.analysis,
      checklist: state.checklist,
      activeTab: state.activeTab,
    });
  }, [state.requestText, state.analysis, state.checklist, state.activeTab]);

  // Auto-dismiss toast (5s when undo-delete is offered, 2.8s otherwise)
  useEffect(() => {
    if (!state.toastMessage) return;
    const duration = state.toastActionType === "undo-delete" ? 5000 : 2800;
    const timer = window.setTimeout(() => {
      dispatch({ type: "CLEAR_TOAST" });
    }, duration);
    return () => window.clearTimeout(timer);
  }, [state.toastMessage, state.toastActionType, state.toastToken]);

  const setRequestText = useCallback((text: string) => {
    dispatch({ type: "SET_REQUEST_TEXT", text });
  }, []);

  const runAnalysis = useCallback(
    async (overrideText?: string): Promise<boolean> => {
      const raw = overrideText !== undefined ? overrideText : state.requestText;
      if (overrideText !== undefined) {
        dispatch({ type: "SET_REQUEST_TEXT", text: overrideText });
      }

      const trimmed = raw.trim();
      if (!trimmed) {
        dispatch({ type: "SET_VALIDATION_MESSAGE", message: "Paste a request to begin" });
        return false;
      }

      if (raw.length > 4000) {
        dispatch({
          type: "SET_VALIDATION_MESSAGE",
          message: "Please shorten the request to 4,000 characters",
        });
        return false;
      }

      const requestId = ++analyzeCounterRef.current;
      dispatch({ type: "START_ANALYZE" });

      try {
        const result = await analyzeRequest(raw);
        if (requestId === analyzeCounterRef.current) {
          dispatch({ type: "ANALYZE_SUCCESS", result });
          return true;
        }
        return false;
      } catch {
        if (requestId === analyzeCounterRef.current) {
          dispatch({
            type: "ANALYZE_ERROR",
            message: "We couldn't analyze this request. Your text is safe. Try again.",
          });
        }
        return false;
      }
    },
    [state.requestText]
  );

  const setEditingRequest = useCallback((editing: boolean) => {
    dispatch({ type: "SET_EDITING_REQUEST", editing });
  }, []);

  const setFilterStatus = useCallback((status: FilterStatus) => {
    dispatch({ type: "SET_FILTER_STATUS", status });
  }, []);

  const selectItemInRequest = useCallback((itemId: string) => {
    dispatch({ type: "SELECT_ITEM_IN_REQUEST", itemId });
  }, []);

  const selectItemInReview = useCallback((itemId: string) => {
    dispatch({ type: "SELECT_ITEM_IN_REVIEW", itemId });
  }, []);

  const updateReviewItem = useCallback(
    (itemId: string, patch: { label?: string; value?: string | null }) => {
      dispatch({ type: "UPDATE_REVIEW_ITEM", itemId, ...patch });
    },
    []
  );

  const toggleQuestionForItem = useCallback((itemId: string, forceInclude?: boolean) => {
    dispatch({ type: "TOGGLE_QUESTION_FOR_ITEM", itemId, forceInclude });
  }, []);

  const addVagueTermQuestion = useCallback((term: string, why: string) => {
    dispatch({ type: "ADD_VAGUE_TERM_QUESTION", term, why });
  }, []);

  const addQuestion = useCallback((text: string) => {
    dispatch({ type: "ADD_QUESTION", text });
  }, []);

  const updateQuestionText = useCallback((questionId: string, text: string) => {
    dispatch({ type: "UPDATE_QUESTION_TEXT", questionId, text });
  }, []);

  const deleteQuestion = useCallback((questionId: string) => {
    dispatch({ type: "DELETE_QUESTION", questionId });
  }, []);

  const undoDeleteQuestion = useCallback(() => {
    dispatch({ type: "UNDO_DELETE_QUESTION" });
  }, []);

  const toggleQuestionIncluded = useCallback((questionId: string) => {
    dispatch({ type: "TOGGLE_QUESTION_INCLUDED", questionId });
  }, []);

  const moveQuestion = useCallback((questionId: string, direction: "up" | "down") => {
    dispatch({ type: "MOVE_QUESTION", questionId, direction });
  }, []);

  const reorderQuestion = useCallback((draggedId: string, targetId: string) => {
    dispatch({ type: "REORDER_QUESTION", draggedId, targetId });
  }, []);

  const toggleChecklistEntry = useCallback((entryId: string) => {
    dispatch({ type: "TOGGLE_CHECKLIST_ENTRY", entryId });
  }, []);

  const updateChecklistEntry = useCallback((entryId: string, text: string) => {
    dispatch({ type: "UPDATE_CHECKLIST_ENTRY", entryId, text });
  }, []);

  const deleteChecklistEntry = useCallback((entryId: string) => {
    dispatch({ type: "DELETE_CHECKLIST_ENTRY", entryId });
  }, []);

  const addChecklistEntry = useCallback((group: "confirmed" | "pending", text: string) => {
    dispatch({ type: "ADD_CHECKLIST_ENTRY", group, text });
  }, []);

  const setActiveTab = useCallback((tab: WorkspaceTab) => {
    dispatch({ type: "SET_ACTIVE_TAB", tab });
  }, []);

  const dismissRestoredBanner = useCallback(() => {
    dispatch({ type: "DISMISS_RESTORED_BANNER" });
  }, []);

  const clearDraft = useCallback(() => {
    analyzeCounterRef.current++;
    dispatch({ type: "CLEAR_DRAFT" });
  }, []);

  const showToast = useCallback((message: string) => {
    dispatch({ type: "SHOW_TOAST", message });
  }, []);

  const clearToast = useCallback(() => {
    dispatch({ type: "CLEAR_TOAST" });
  }, []);

  const toggleTheme = useCallback(() => {
    dispatch({ type: "TOGGLE_THEME" });
  }, []);

  const isEvidenceStale = Boolean(
    state.analysis && normalizeRequestText(state.requestText) !== state.analysis.originalText
  );

  const value: DraftContextValue = {
    state,
    isEvidenceStale,
    setRequestText,
    runAnalysis,
    setEditingRequest,
    setFilterStatus,
    selectItemInRequest,
    selectItemInReview,
    updateReviewItem,
    toggleQuestionForItem,
    addVagueTermQuestion,
    addQuestion,
    updateQuestionText,
    deleteQuestion,
    undoDeleteQuestion,
    toggleQuestionIncluded,
    moveQuestion,
    reorderQuestion,
    toggleChecklistEntry,
    updateChecklistEntry,
    deleteChecklistEntry,
    addChecklistEntry,
    setActiveTab,
    dismissRestoredBanner,
    clearDraft,
    showToast,
    clearToast,
    toggleTheme,
  };

  return React.createElement(DraftContext.Provider, { value }, children);
}

export function useDraftStore(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) {
    throw new Error("useDraftStore must be used inside a DraftProvider");
  }
  return ctx;
}
