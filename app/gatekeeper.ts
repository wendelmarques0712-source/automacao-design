/**
 * Brand Gatekeeper — Validador automático das regras 99Pay
 *
 * Bloqueia geração/exportação quando inputs violam o Brandbook.
 * Integrado em ambos os Workspaces antes de qualquer ação destrutiva.
 */

import {
  ALLOWED_BACKGROUND_COLORS,
  BLOCKED_KEYWORDS,
  BRAND_FONT,
  RESTRICTED_COLORS,
  SIZE_LIMITS,
} from "./constants";
import type {
  CopyInputs,
  DesignInputs,
  ValidationIssue,
  ValidationResult,
} from "@/types";

const allowedBgHexes = Object.values(ALLOWED_BACKGROUND_COLORS).map((c) =>
  c.hex.toUpperCase()
);

function normalizeHex(hex: string): string {
  const h = hex.trim().toUpperCase();
  return h.startsWith("#") ? h : `#${h}`;
}

function isGreenPredominant(hex: string): boolean {
  const normalized = normalizeHex(hex);
  return RESTRICTED_COLORS.green.some(
    (g) => g.toUpperCase() === normalized
  );
}

function isBlackHighlight(hex: string): boolean {
  const normalized = normalizeHex(hex);
  return RESTRICTED_COLORS.blackAsHighlight.some(
    (b) => b.toUpperCase() === normalized
  );
}

/** Verifica texto contra palavras-chave de design não-flat */
export function validateFlatDesign(text: string, field?: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lower = text.toLowerCase();

  for (const keyword of BLOCKED_KEYWORDS) {
    if (lower.includes(keyword.toLowerCase())) {
      issues.push({
        id: `flat-${keyword}-${field ?? "general"}`,
        severity: "error",
        field,
        message: `Termo "${keyword}" detectado. A 99Pay exige Flat Design — sem 3D, degradês ou sombras.`,
        rule: "flat-design",
      });
    }
  }

  return issues;
}

/** Valida cor de fundo contra paleta permitida */
export function validateBackgroundColor(hex: string): ValidationIssue[] {
  const normalized = normalizeHex(hex);

  if (!allowedBgHexes.includes(normalized)) {
    return [
      {
        id: "bg-color-invalid",
        severity: "error",
        field: "backgroundColor",
        message: `Cor de fundo "${hex}" não permitida. Use: Amarelo 99, Laranja, Cinza Claro ou Branco.`,
        rule: "background-colors",
      },
    ];
  }

  return [];
}

/** Valida cores restritas (verde predominante, preto em destaque) */
export function validateRestrictedColors(
  hex: string,
  context: "accent" | "background" | "element"
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const normalized = normalizeHex(hex);

  if (isGreenPredominant(normalized)) {
    issues.push({
      id: `green-restricted-${context}`,
      severity: "error",
      field: context,
      message: "Verde não pode ser cor predominante em elementos gráficos 99Pay.",
      rule: "no-green-predominant",
    });
  }

  if (context === "accent" && isBlackHighlight(normalized)) {
    issues.push({
      id: "black-highlight",
      severity: "error",
      field: "accentColor",
      message: "Preto nunca pode ser a cor de maior destaque de um elemento gráfico.",
      rule: "no-black-highlight",
    });
  }

  return issues;
}

/** Valida dimensões personalizadas */
export function validateCustomSize(
  width: number,
  height: number
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (width < SIZE_LIMITS.min || height < SIZE_LIMITS.min) {
    issues.push({
      id: "size-too-small",
      severity: "error",
      field: "dimensions",
      message: `Dimensão mínima: ${SIZE_LIMITS.min}px.`,
      rule: "size-limits",
    });
  }

  if (width > SIZE_LIMITS.max || height > SIZE_LIMITS.max) {
    issues.push({
      id: "size-too-large",
      severity: "error",
      field: "dimensions",
      message: `Dimensão máxima: ${SIZE_LIMITS.max}px.`,
      rule: "size-limits",
    });
  }

  return issues;
}

/** Valida tipografia (Montserrat exclusiva) */
export function validateTypography(fontFamily: string): ValidationIssue[] {
  if (!fontFamily.toLowerCase().includes("montserrat")) {
    return [
      {
        id: "font-invalid",
        severity: "error",
        field: "fontFamily",
        message: `Fonte "${fontFamily}" não permitida. Use exclusivamente Montserrat.`,
        rule: "typography-montserrat",
      },
    ];
  }
  return [];
}

/** Valida estilo de botão (pill shape) */
export function validateButtonStyle(borderRadius: number, height: number): ValidationIssue[] {
  const expectedRadius = height / 2;
  const tolerance = 2;

  if (Math.abs(borderRadius - expectedRadius) > tolerance && borderRadius < 9999) {
    return [
      {
        id: "button-not-pill",
        severity: "error",
        field: "button",
        message: "Botões devem ter extremidades 100% circulares (pill shape).",
        rule: "pill-buttons",
      },
    ];
  }

  return [];
}

/** Validação completa — agrega todas as regras */
export function runBrandGatekeeper(input: {
  copy?: CopyInputs;
  design?: DesignInputs;
  customPrompt?: string;
  customWidth?: number;
  customHeight?: number;
  fontFamily?: string;
}): ValidationResult {
  const issues: ValidationIssue[] = [];

  // Validar todos os campos de copy
  if (input.copy) {
    const copyFields: (keyof CopyInputs)[] = ["header", "headline", "apoio", "destaque"];
    for (const field of copyFields) {
      issues.push(...validateFlatDesign(input.copy[field], field));
    }
  }

  if (input.customPrompt) {
    issues.push(...validateFlatDesign(input.customPrompt, "prompt"));
  }

  // Validar cores de design
  if (input.design) {
    issues.push(...validateBackgroundColor(input.design.backgroundColor));
    issues.push(
      ...validateRestrictedColors(input.design.accentColor, "accent")
    );
    issues.push(
      ...validateRestrictedColors(input.design.backgroundColor, "background")
    );
  }

  // Validar tamanho personalizado
  if (input.customWidth !== undefined && input.customHeight !== undefined) {
    issues.push(...validateCustomSize(input.customWidth, input.customHeight));
  }

  // Validar tipografia
  if (input.fontFamily) {
    issues.push(...validateTypography(input.fontFamily));
  }

  const errors = issues.filter((i) => i.severity === "error");

  return {
    isValid: errors.length === 0,
    issues,
  };
}

/** Helper: fonte padrão da marca */
export function getBrandFontFamily(): string {
  return BRAND_FONT;
}
