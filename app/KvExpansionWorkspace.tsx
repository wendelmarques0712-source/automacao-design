"use client";

import { useCallback, useState } from "react";
import { Upload, ImageIcon, Loader2, Layers } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { analyzeKeyVisual, fileToBase64 } from "@/lib/ai/vision-service";
import { expandToFormats } from "@/lib/layout/layout-engine";
import { FormatSelector } from "@/components/formats/FormatSelector";
import { CanvasPreviewGrid } from "@/components/canvas/CanvasPreviewGrid";

export function KvExpansionWorkspace() {
  const kvFile = useAppStore((s) => s.kvFile);
  const kvPreviewUrl = useAppStore((s) => s.kvPreviewUrl);
  const setKvFile = useAppStore((s) => s.setKvFile);
  const selectedFormats = useAppStore((s) => s.selectedFormats);
  const setValidationIssues = useAppStore((s) => s.setValidationIssues);
  const isGenerating = useAppStore((s) => s.isGenerating);
  const setIsGenerating = useAppStore((s) => s.setIsGenerating);
  const setCanvasState = useAppStore((s) => s.setCanvasState);
  const design = useAppStore((s) => s.design);
  const setCopy = useAppStore((s) => s.setCopy);

  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        setValidationIssues([
          {
            id: "invalid-file",
            severity: "error",
            message: "Apenas arquivos de imagem são aceitos (PNG, JPG, SVG).",
            rule: "file-type",
          },
        ]);
        return;
      }

      const url = URL.createObjectURL(file);
      setKvFile(file, url);
      setValidationIssues([]);
    },
    [setKvFile, setValidationIssues]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleExpand = useCallback(async () => {
    if (!kvFile) {
      setValidationIssues([
        {
          id: "no-kv",
          severity: "error",
          message: "Faça upload de um KV base antes de desdobrar.",
          rule: "kv-required",
        },
      ]);
      return;
    }

    if (selectedFormats.length === 0) {
      setValidationIssues([
        {
          id: "no-formats",
          severity: "error",
          message: "Selecione pelo menos um formato para desdobrar.",
          rule: "format-required",
        },
      ]);
      return;
    }

    setIsGenerating(true);

    try {
      /**
       * PLUGAR API DE VISÃO AQUI:
       * analyzeKeyVisual() em lib/ai/vision-service.ts
       * envia o KV para GPT-4V / Claude Vision e recebe elementos detectados.
       */
      const base64 = await fileToBase64(kvFile);
      const analysis = await analyzeKeyVisual({
        imageBase64: base64,
        mimeType: kvFile.type,
      });

      if (analysis.copy) {
        setCopy(analysis.copy);
      }

      // Motor de desdobramento — gera layouts editáveis (NÃO imagens estáticas)
      const layouts = expandToFormats(
        {
          copy: {
            header: analysis.copy.header ?? "",
            headline: analysis.copy.headline ?? "",
            apoio: analysis.copy.apoio ?? "",
            destaque: analysis.copy.destaque ?? "",
          },
          backgroundColor: analysis.suggestedBackground ?? design.backgroundColor,
          accentColor: design.accentColor,
          detectedElements: analysis.detectedElements,
        },
        selectedFormats
      );

      for (const layout of layouts) {
        setCanvasState(layout.format.id, {
          formatId: layout.format.id,
          layout,
          isDirty: false,
        });
      }

      setValidationIssues([]);
    } finally {
      setIsGenerating(false);
    }
  }, [
    kvFile,
    selectedFormats,
    design,
    setValidationIssues,
    setIsGenerating,
    setCanvasState,
    setCopy,
  ]);

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Painel de controles */}
      <div className="w-full max-w-md border-r border-surface-border overflow-y-auto">
        <div className="p-5 space-y-6">
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-yellow" />
              Desdobramento de KV
            </h1>
            <p className="text-xs text-surface-muted mt-0.5">
              Upload do KV base → desdobramento automático em múltiplos formatos
            </p>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
              isDragging
                ? "border-brand-yellow bg-brand-yellow/5"
                : "border-surface-border hover:border-brand-yellow/40"
            }`}
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/*";
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) handleFile(file);
              };
              input.click();
            }}
          >
            {kvPreviewUrl ? (
              <div className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={kvPreviewUrl}
                  alt="KV Preview"
                  className="max-h-48 mx-auto rounded-lg object-contain"
                />
                <p className="text-xs text-surface-muted">
                  {kvFile?.name} — Clique ou arraste para substituir
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 mx-auto rounded-xl bg-surface-overlay flex items-center justify-center">
                  <Upload className="w-6 h-6 text-brand-yellow" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    Arraste o KV base aqui
                  </p>
                  <p className="text-xs text-surface-muted mt-1">
                    PNG, JPG ou SVG — Key Visual master
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Formatos */}
          <FormatSelector />

          {/* Desdobrar */}
          <div className="sticky bottom-0 bg-surface-raised pt-3 pb-1">
            <button
              onClick={handleExpand}
              disabled={isGenerating || !kvFile}
              className="pill-button-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Desdobrando...
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4" />
                  Desdobrar em {selectedFormats.length || "..."} formato(s)
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Canvas editáveis */}
      <div className="flex-1 overflow-y-auto bg-surface-bg p-5">
        <CanvasPreviewGrid />
      </div>
    </div>
  );
}
