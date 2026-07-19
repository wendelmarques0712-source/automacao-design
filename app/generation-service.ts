/**
 * AI Generation Service — Camada de abstração para APIs de IA
 *
 * ═══════════════════════════════════════════════════════════════════
 * COMO PLUGAR A API REAL:
 * ═══════════════════════════════════════════════════════════════════
 *
 * 1. GERAÇÃO DE IMAGEM (DALL-E 3, Midjourney, modelo interno):
 *    - Substitua `mockGenerateImage()` por chamada HTTP real
 *    - Endpoint sugerido: POST /api/ai/generate
 *    - Payload: AIGenerationRequest
 *    - Headers: Authorization Bearer {API_KEY}
 *
 *    Exemplo com OpenAI DALL-E 3:
 *    ```ts
 *    const response = await fetch('https://api.openai.com/v1/images/generations', {
 *      method: 'POST',
 *      headers: {
 *        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
 *        'Content-Type': 'application/json',
 *      },
 *      body: JSON.stringify({
 *        model: 'dall-e-3',
 *        prompt: buildPromptFromInputs(request),
 *        size: `${format.width}x${format.height}`,
 *        quality: 'hd',
 *      }),
 *    });
 *    ```
 *
 * 2. ANÁLISE DE KV (Vision API — GPT-4V, Claude Vision, Google Vision):
 *    - Substitua `mockAnalyzeKV()` em vision-service.ts
 *    - Envia imagem base64 + prompt estruturado pedindo detecção de:
 *      textos, botões, cores, posições relativas
 *    - Retorna CanvasElement[] para alimentar o layout engine
 *
 * 3. VARIÁVEIS DE AMBIENTE (.env.local):
 *    AI_PROVIDER=openai|midjourney|internal
 *    OPENAI_API_KEY=sk-...
 *    MIDJOURNEY_API_KEY=...
 *    INTERNAL_AI_ENDPOINT=https://...
 *
 * ═══════════════════════════════════════════════════════════════════
 */

import type {
  AIGenerationRequest,
  AIGenerationResponse,
  AIModel,
  AdaptedLayout,
} from "@/types";
import { adaptLayoutForFormat } from "@/lib/layout/layout-engine";

/** Modelos disponíveis — expandir conforme integrações */
export const AI_MODELS: AIModel[] = [
  {
    id: "dalle-3",
    name: "DALL-E 3",
    provider: "OpenAI",
    credits: 8,
    capabilities: ["Texto e imagem"],
    isNew: false,
  },
  {
    id: "gpt-image-2",
    name: "GPT Image 2",
    provider: "OpenAI",
    credits: 10,
    capabilities: ["Texto e imagem"],
    isNew: true,
  },
  {
    id: "99pay-internal",
    name: "99Pay Brand Model",
    provider: "99Pay",
    credits: 5,
    capabilities: ["Texto e imagem", "Brand-safe"],
    isNew: true,
  },
  {
    id: "seedream-4.5",
    name: "Seedream 4.5",
    provider: "ByteDance",
    credits: 5,
    capabilities: ["Texto e imagem"],
    isNew: true,
  },
];

/**
 * Constrói prompt estruturado a partir dos inputs do usuário.
 * Inclui constraints do Brandbook para guiar a IA.
 */
export function buildPromptFromInputs(request: AIGenerationRequest): string {
  const { copy, design, prompt: customPrompt } = request;

  const brandConstraints = [
    "Flat design only, no gradients, no shadows, no 3D effects",
    "Montserrat font family",
    "Pill-shaped buttons with fully rounded ends",
    `Background color: ${design.backgroundColor}`,
    `Accent color: ${design.accentColor}`,
    "99Pay fintech brand aesthetic",
  ].join(". ");

  const copyBlock = [
    copy.header && `Header: "${copy.header}"`,
    copy.headline && `Headline: "${copy.headline}"`,
    copy.apoio && `Supporting text: "${copy.apoio}"`,
    copy.destaque && `Highlight: "${copy.destaque}"`,
  ]
    .filter(Boolean)
    .join(". ");

  return [customPrompt, copyBlock, brandConstraints].filter(Boolean).join("\n\n");
}

/**
 * Calcula créditos necessários com base no modelo e quantidade de formatos.
 */
export function calculateCredits(modelId: string, formatCount: number): number {
  const model = AI_MODELS.find((m) => m.id === modelId);
  return (model?.credits ?? 5) * formatCount;
}

/**
 * MOCK: Simula geração de imagem via IA.
 *
 * PLUGAR API REAL: Substituir corpo desta função por fetch() ao provider.
 * Manter a mesma assinatura e tipo de retorno.
 */
async function mockGenerateImage(
  request: AIGenerationRequest
): Promise<AIGenerationResponse> {
  // Simula latência de rede da API
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const layouts: AdaptedLayout[] = request.formats.map((format) =>
    adaptLayoutForFormat(
      {
        copy: request.copy,
        backgroundColor: request.design.backgroundColor,
        accentColor: request.design.accentColor,
      },
      format
    )
  );

  return {
    success: true,
    jobId: `job_${Date.now()}`,
    message: "KV base gerado com sucesso (mock). Plugue a API real em generation-service.ts.",
    layouts,
  };
}

/**
 * Ponto de entrada público para geração IA.
 * Workspace 1 chama esta função.
 */
export async function generateWithAI(
  request: AIGenerationRequest
): Promise<AIGenerationResponse> {
  const prompt = buildPromptFromInputs(request);

  // TODO: Trocar mockGenerateImage por chamada real quando API estiver configurada
  // if (process.env.AI_PROVIDER === 'openai') return callOpenAI(request, prompt);
  // if (process.env.AI_PROVIDER === 'internal') return callInternalAI(request, prompt);

  console.info("[AI Service] Prompt gerado:", prompt);
  return mockGenerateImage(request);
}
