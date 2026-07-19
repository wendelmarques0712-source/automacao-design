"use client";

import { useCallback } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { runBrandGatekeeper } from "@/lib/brand/gatekeeper";
import { generateWithAI, calculateCredits } from "@/lib/ai/generation-service";
import { ModelSelector } from "./ModelSelector";
import { DesignInputsPanel } from "./DesignInputsPanel";
import { FormatSelector } from "@/components/formats/FormatSelector";
import { CanvasPreviewGrid } from "@/components/canvas/CanvasPreviewGrid";

export function GenerationWorkspace() {
  const copy = useAppStore((s) => s.copy);
  const setCopy = useAppStore((s) => s.setCopy);
  const design = useAppStore((s) => s.design);
  const selectedModel = useAppStore((s) => s.selectedModel);
  const setSelectedModel = useAppStore((s) => s.setSelectedModel);
  const customPrompt = useAppStore((s) => s.customPrompt);
  const setCustomPrompt = useAppStore((s) => s.setCustomPrompt);
  const selectedFormats = useAppStore((s) => s.selectedFormats);
  const setValidationIssues = useAppStore((s) => s.setValidationIssues);
  const isGenerating = useAppStore((s) => s.isGenerating);
  const setIsGenerating = useAppStore((s) => s.setIsGenerating);
  const setCanvasState = useAppStore((s) => s.setCanvasState);

  const credits = calculateCredits(
    selectedModel,
    Math.max(selectedFormats.length, 1)
  );

  const handleGenerate = useCallback(async () => {
    // Gatekeeper — bloqueia se violar brand guidelines
    const validation = runBrandGatekeeper({
      copy,
      design,
      customPrompt,
    });

    setValidationIssues(validation.issues);

    if (!validation.isValid) return;

    if (selectedFormats.length === 0) {
      setValidationIssues([
        {
          id: "no-formats",
          severity: "error",
          message: "Selecione pelo menos um formato para gerar.",
          rule: "format-required",
        },
      ]);
      return;
    }

    setIsGenerating(true);

    try {
      /**
       * PLUGAR API DE IA AQUI:
       * generateWithAI() em lib/ai/generation-service.ts
       * já está estruturada para receber a API real.
       */
      const response = await generateWithAI({
        model: selectedModel,
        copy,
        design,
        formats: selectedFormats,
        prompt: customPrompt,
      });

      if (response.success && response.layouts) {
        for (const layout of response.layouts) {
          setCanvasState(layout.format.id, {
            formatId: layout.format.id,
            layout,
            isDirty: false,
          });
        }
        setValidationIssues([]);
      }
    } finally {
      setIsGenerating(false);
    }
  }, [
    copy,
    design,
    customPrompt,
    selectedModel,
    selectedFormats,
    setValidationIssues,
    setIsGenerating,
    setCanvasState,
  ]);

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Painel de controles (esquerda) */}
      <div className="w-full max-w-md border-r border-surface-border overflow-y-auto">
        <div className="p-5 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-yellow" />
                Gerador de KV IA
              </h1>
              <p className="text-xs text-surface-muted mt-0.5">
                Geração a partir do zero com brand guidelines
              </p>
            </div>
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>

          {/* Prompt livre (opcional) */}
          <div>
            <label className="text-xs font-semibold text-surface-muted mb-1.5 block">
              Prompt
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Descreva a imagem que deseja criar..."
              rows={3}
              className="input-dark resize-none"
            />
          </div>

          {/* Campos de copy */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-surface-muted block">
              Textos do KV
            </label>
            {(
              [
                ["header", "Header", "Ex: 99Pay"],
                ["headline", "Headline", "Ex: Seu dinheiro, do seu jeito"],
                ["apoio", "Apoio", "Ex: Pague, transfira e gerencie..."],
                ["destaque", "Destaque (CTA)", "Ex: Saiba mais"],
              ] as const
            ).map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="text-[10px] text-surface-muted mb-1 block">
                  {label}
                </label>
                <input
                  type="text"
                  value={copy[key]}
                  onChange={(e) => setCopy({ [key]: e.target.value })}
                  placeholder={placeholder}
                  className="input-dark"
                />
              </div>
            ))}
          </div>

          {/* Cores e elementos */}
          <DesignInputsPanel />

          {/* Formatos */}
          <FormatSelector />

          {/* Créditos + Gerar */}
          <div className="sticky bottom-0 bg-surface-raised pt-3 pb-1 space-y-3">
            <p className="text-xs text-surface-muted text-center">
              Créditos necessários:{" "}
              <span className="text-brand-yellow font-semibold">{credits}</span>
            </p>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="pill-button-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Gerar KV
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Preview dos canvas gerados (direita) */}
      <div className="flex-1 overflow-y-auto bg-surface-bg p-5">
        <CanvasPreviewGrid />
      </div>
    </div>
  );
}
