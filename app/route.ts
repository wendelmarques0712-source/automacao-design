/**
 * API Route — Geração de imagem via IA
 *
 * PLUGAR API REAL:
 * Este endpoint recebe o payload do Workspace 1 e encaminha ao provider configurado.
 * Mantém a API key no servidor (nunca exposta ao client).
 *
 * Uso: POST /api/ai/generate
 * Body: AIGenerationRequest
 */

import { NextRequest, NextResponse } from "next/server";
import { generateWithAI } from "@/lib/ai/generation-service";
import { runBrandGatekeeper } from "@/lib/brand/gatekeeper";
import type { AIGenerationRequest } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body: AIGenerationRequest = await request.json();

    // Gatekeeper server-side (dupla validação)
    const validation = runBrandGatekeeper({
      copy: body.copy,
      design: body.design,
      customPrompt: body.prompt,
    });

    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, issues: validation.issues },
        { status: 422 }
      );
    }

    // TODO: Trocar generateWithAI mock por provider real usando env vars:
    // const provider = process.env.AI_PROVIDER;
    // if (provider === 'openai') { ... }

    const result = await generateWithAI(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[API /ai/generate]", error);
    return NextResponse.json(
      { success: false, message: "Erro interno na geração" },
      { status: 500 }
    );
  }
}
