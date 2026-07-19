/**
 * Vision Service — Análise de KV via API de Visão Computacional
 *
 * ═══════════════════════════════════════════════════════════════════
 * COMO PLUGAR A API DE VISÃO:
 * ═══════════════════════════════════════════════════════════════════
 *
 * Workspace 2 usa este serviço após upload do KV base.
 * A API de visão deve retornar elementos detectados (textos, botões,
 * imagens) com posições relativas para o layout engine adaptar.
 *
 * Exemplo com GPT-4 Vision:
 * ```ts
 * const response = await fetch('https://api.openai.com/v1/chat/completions', {
 *   method: 'POST',
 *   headers: {
 *     'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
 *     'Content-Type': 'application/json',
 *   },
 *   body: JSON.stringify({
 *     model: 'gpt-4-vision-preview',
 *     messages: [{
 *       role: 'user',
 *       content: [
 *         { type: 'text', text: VISION_EXTRACTION_PROMPT },
 *         { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
 *       ],
 *     }],
 *     response_format: { type: 'json_object' },
 *   }),
 * });
 * ```
 *
 * O prompt de extração deve pedir JSON com:
 * { elements: CanvasElement[], colors: string[], copy: CopyInputs }
 *
 * Alternativas: Google Cloud Vision, AWS Rekognition, Claude 3 Vision
 * ═══════════════════════════════════════════════════════════════════
 */

import type {
  VisionAnalysisRequest,
  VisionAnalysisResponse,
  CanvasElement,
} from "@/types";
import { ALLOWED_BACKGROUND_COLORS } from "@/lib/brand/constants";
import { getBrandFontFamily } from "@/lib/brand/gatekeeper";

const VISION_EXTRACTION_PROMPT = `
Analise esta Key Visual (KV) da marca 99Pay e extraia:
1. Todos os textos visíveis (header, headline, apoio, destaque/CTA)
2. Botões (posição, cor, texto)
3. Cores dominantes (hex)
4. Posições relativas de cada elemento (0-1 normalizado)

Retorne JSON: { elements: CanvasElement[], dominantColors: string[], copy: {} }
Regras 99Pay: Flat design, Montserrat, pill buttons, cores de fundo permitidas.
`.trim();

/**
 * MOCK: Simula análise de KV com detecção de elementos.
 *
 * PLUGAR API REAL: Enviar imageBase64 para Vision API e parsear resposta.
 */
async function mockAnalyzeKV(
  _request: VisionAnalysisRequest
): Promise<VisionAnalysisResponse> {
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const font = getBrandFontFamily();

  // Elementos simulados detectados no KV (posições relativas 0-1)
  const detectedElements: CanvasElement[] = [
    {
      id: "detected-header",
      type: "text",
      content: "99Pay",
      x: 0.08,
      y: 0.06,
      width: 0.25,
      height: 0.08,
      fontSize: 24,
      fontFamily: font,
      fill: "#000000",
    },
    {
      id: "detected-headline",
      type: "text",
      content: "Seu dinheiro, do seu jeito",
      x: 0.08,
      y: 0.22,
      width: 0.7,
      height: 0.15,
      fontSize: 42,
      fontFamily: font,
      fill: "#000000",
    },
    {
      id: "detected-apoio",
      type: "text",
      content: "Pague, transfira e gerencie tudo em um só lugar.",
      x: 0.08,
      y: 0.42,
      width: 0.65,
      height: 0.1,
      fontSize: 18,
      fontFamily: font,
      fill: "#333333",
    },
    {
      id: "detected-cta",
      type: "button",
      content: "Saiba mais",
      x: 0.08,
      y: 0.58,
      width: 0.28,
      height: 0.08,
      fontSize: 16,
      fontFamily: font,
      fill: "#000000",
      backgroundColor: ALLOWED_BACKGROUND_COLORS.amarelo99.hex,
      borderRadius: 9999,
    },
    {
      id: "detected-hero-image",
      type: "image",
      x: 0.55,
      y: 0.15,
      width: 0.4,
      height: 0.7,
    },
  ];

  return {
    success: true,
    detectedElements,
    dominantColors: [
      ALLOWED_BACKGROUND_COLORS.amarelo99.hex,
      "#000000",
      ALLOWED_BACKGROUND_COLORS.laranja.hex,
    ],
    suggestedBackground: ALLOWED_BACKGROUND_COLORS.amarelo99.hex,
    copy: {
      header: "99Pay",
      headline: "Seu dinheiro, do seu jeito",
      apoio: "Pague, transfira e gerencie tudo em um só lugar.",
      destaque: "Saiba mais",
    },
  };
}

/**
 * Ponto de entrada público — Workspace 2 chama após upload do KV.
 */
export async function analyzeKeyVisual(
  request: VisionAnalysisRequest
): Promise<VisionAnalysisResponse> {
  console.info("[Vision Service] Prompt de extração:", VISION_EXTRACTION_PROMPT.slice(0, 80) + "...");
  // TODO: Substituir mockAnalyzeKV por chamada real à Vision API
  return mockAnalyzeKV(request);
}

/** Converte File para base64 (usado antes de enviar à API) */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] ?? result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
