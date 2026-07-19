/**
 * Estado global da aplicação (Zustand)
 */

import { create } from "zustand";
import type {
  CopyInputs,
  DesignInputs,
  FormatCanvasState,
  ValidationIssue,
  WorkspaceId,
} from "@/types";
import type { FormatPreset } from "@/lib/formats/presets";
import { ALLOWED_BACKGROUND_COLORS } from "@/lib/brand/constants";

interface AppState {
  // Navegação
  activeWorkspace: WorkspaceId;
  setActiveWorkspace: (ws: WorkspaceId) => void;

  // Workspace 1 — Geração IA
  copy: CopyInputs;
  setCopy: (copy: Partial<CopyInputs>) => void;
  design: DesignInputs;
  setDesign: (design: Partial<DesignInputs>) => void;
  selectedModel: string;
  setSelectedModel: (modelId: string) => void;
  customPrompt: string;
  setCustomPrompt: (prompt: string) => void;

  // Formatos selecionados (multi-select)
  selectedFormats: FormatPreset[];
  toggleFormat: (format: FormatPreset) => void;
  setSelectedFormats: (formats: FormatPreset[]) => void;
  selectAllFormats: (formats: FormatPreset[]) => void;
  clearFormats: () => void;

  // Workspace 2 — KV Upload
  kvFile: File | null;
  kvPreviewUrl: string | null;
  setKvFile: (file: File | null, previewUrl: string | null) => void;

  // Canvas states por formato
  canvasStates: Record<string, FormatCanvasState>;
  setCanvasState: (formatId: string, state: FormatCanvasState) => void;
  updateCanvasLayout: (formatId: string, layout: FormatCanvasState["layout"]) => void;

  // Gatekeeper
  validationIssues: ValidationIssue[];
  setValidationIssues: (issues: ValidationIssue[]) => void;

  // UI
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
  activeFormatId: string | null;
  setActiveFormatId: (id: string | null) => void;
  isCalculatorOpen: boolean;
  setCalculatorOpen: (v: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeWorkspace: "generation",
  setActiveWorkspace: (ws) => set({ activeWorkspace: ws }),

  copy: {
    header: "",
    headline: "",
    apoio: "",
    destaque: "",
  },
  setCopy: (copy) => set({ copy: { ...get().copy, ...copy } }),

  design: {
    backgroundColor: ALLOWED_BACKGROUND_COLORS.amarelo99.hex,
    accentColor: ALLOWED_BACKGROUND_COLORS.amarelo99.hex,
    graphicElements: [],
  },
  setDesign: (design) => set({ design: { ...get().design, ...design } }),

  selectedModel: "99pay-internal",
  setSelectedModel: (modelId) => set({ selectedModel: modelId }),

  customPrompt: "",
  setCustomPrompt: (prompt) => set({ customPrompt: prompt }),

  selectedFormats: [],
  toggleFormat: (format) => {
    const current = get().selectedFormats;
    const exists = current.some((f) => f.id === format.id);
    set({
      selectedFormats: exists
        ? current.filter((f) => f.id !== format.id)
        : [...current, format],
    });
  },
  setSelectedFormats: (formats) => set({ selectedFormats: formats }),
  selectAllFormats: (formats) => set({ selectedFormats: formats }),
  clearFormats: () => set({ selectedFormats: [] }),

  kvFile: null,
  kvPreviewUrl: null,
  setKvFile: (file, previewUrl) => set({ kvFile: file, kvPreviewUrl: previewUrl }),

  canvasStates: {},
  setCanvasState: (formatId, state) =>
    set({ canvasStates: { ...get().canvasStates, [formatId]: state } }),
  updateCanvasLayout: (formatId, layout) => {
    const existing = get().canvasStates[formatId];
    if (existing) {
      set({
        canvasStates: {
          ...get().canvasStates,
          [formatId]: { ...existing, layout, isDirty: true },
        },
      });
    }
  },

  validationIssues: [],
  setValidationIssues: (issues) => set({ validationIssues: issues }),

  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),

  activeFormatId: null,
  setActiveFormatId: (id) => set({ activeFormatId: id }),

  isCalculatorOpen: false,
  setCalculatorOpen: (v) => set({ isCalculatorOpen: v }),
}));
