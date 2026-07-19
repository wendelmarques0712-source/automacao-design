/**
 * Tipos centrais da aplicação 99Pay Format Studio
 */

import type { FormatPreset } from "@/lib/formats/presets";

export type WorkspaceId = "generation" | "expansion";

/** Campos de copy para Workspace 1 (Geração IA) */
export interface CopyInputs {
  header: string;
  headline: string;
  apoio: string;
  destaque: string;
}

/** Seleção de cores e elementos gráficos */
export interface DesignInputs {
  backgroundColor: string;
  accentColor: string;
  graphicElements: string[];
}

/** Modelo de IA disponível (mock — plugar API real depois) */
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  credits: number;
  capabilities: string[];
  isNew?: boolean;
}

/** Resultado de validação do Gatekeeper */
export interface ValidationIssue {
  id: string;
  severity: "error" | "warning";
  field?: string;
  message: string;
  rule: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
}

/** Elemento editável no canvas Fabric.js */
export interface CanvasElement {
  id: string;
  type: "text" | "button" | "image" | "shape";
  content?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize?: number;
  fontFamily?: string;
  fill?: string;
  backgroundColor?: string;
  borderRadius?: number;
}

/** Layout adaptado para um formato específico */
export interface AdaptedLayout {
  format: FormatPreset;
  elements: CanvasElement[];
  backgroundColor: string;
}

/** Estado de um canvas editável por formato */
export interface FormatCanvasState {
  formatId: string;
  layout: AdaptedLayout;
  fabricJson?: object;
  isDirty: boolean;
}

/** Payload para API de geração IA */
export interface AIGenerationRequest {
  model: string;
  copy: CopyInputs;
  design: DesignInputs;
  formats: FormatPreset[];
  prompt?: string;
}

/** Resposta mockada da API de geração */
export interface AIGenerationResponse {
  success: boolean;
  jobId: string;
  previewUrl?: string;
  layouts?: AdaptedLayout[];
  message: string;
}

/** Payload para API de visão (análise de KV) */
export interface VisionAnalysisRequest {
  imageBase64: string;
  mimeType: string;
}

/** Resposta da API de visão — extrai elementos do KV */
export interface VisionAnalysisResponse {
  success: boolean;
  detectedElements: CanvasElement[];
  dominantColors: string[];
  suggestedBackground: string;
  copy: Partial<CopyInputs>;
}
