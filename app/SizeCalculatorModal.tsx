"use client";

import { useState, useMemo } from "react";
import { X, Ruler, Ratio } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { COMMON_RATIOS, SIZE_LIMITS } from "@/lib/brand/constants";
import { createCustomFormat } from "@/lib/formats/presets";
import { validateCustomSize } from "@/lib/brand/gatekeeper";

interface SizeCalculatorModalProps {
  onClose: () => void;
}

type CalcMode = "size" | "ratio";

export function SizeCalculatorModal({ onClose }: SizeCalculatorModalProps) {
  const toggleFormat = useAppStore((s) => s.toggleFormat);
  const setValidationIssues = useAppStore((s) => s.setValidationIssues);

  const [mode, setMode] = useState<CalcMode>("size");
  const [selectedRatio, setSelectedRatio] = useState(COMMON_RATIOS[7]);
  const [ratioW, setRatioW] = useState(16);
  const [ratioH, setRatioH] = useState(9);
  const [pixelW, setPixelW] = useState(1920);
  const [pixelH, setPixelH] = useState(1080);

  const previewStyle = useMemo(() => {
    const maxDim = 200;
    const aspect = pixelW / pixelH;
    if (aspect >= 1) {
      return { width: maxDim, height: maxDim / aspect };
    }
    return { width: maxDim * aspect, height: maxDim };
  }, [pixelW, pixelH]);

  const handleRatioSelect = (item: (typeof COMMON_RATIOS)[number]) => {
    setSelectedRatio(item);
    setRatioW(parseInt(item.ratio.split(":")[0]) || 16);
    setRatioH(parseInt(item.ratio.split(":")[1]) || 9);
    setPixelW(item.width);
    setPixelH(item.height);
  };

  const handleApply = () => {
    const sizeIssues = validateCustomSize(pixelW, pixelH);
    if (sizeIssues.length > 0) {
      setValidationIssues(sizeIssues);
      return;
    }

    const customFormat = createCustomFormat(pixelW, pixelH);
    toggleFormat(customFormat);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="surface-card w-full max-w-lg mx-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h2 className="text-lg font-bold">Calculadora de tamanhos</h2>
          <button
            onClick={onClose}
            className="text-brand-yellow hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Proporções comuns */}
          <div>
            <label className="text-xs text-surface-muted mb-1.5 block">
              Proporções de Tela Comuns
            </label>
            <select
              value={selectedRatio.label}
              onChange={(e) => {
                const item = COMMON_RATIOS.find((r) => r.label === e.target.value);
                if (item) handleRatioSelect(item);
              }}
              className="input-dark"
            >
              {COMMON_RATIOS.map((r) => (
                <option key={r.label} value={r.label}>
                  {r.label} ({r.ratio})
                </option>
              ))}
            </select>
          </div>

          {/* Modo de cálculo */}
          <div>
            <label className="text-xs text-surface-muted mb-1.5 block">
              Modo de Cálculo
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setMode("size")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-pill text-sm font-medium transition-all ${
                  mode === "size"
                    ? "bg-brand-yellow text-black"
                    : "bg-surface-overlay border border-surface-border text-surface-muted"
                }`}
              >
                <Ruler className="w-4 h-4" />
                Calcular Tamanho
              </button>
              <button
                onClick={() => setMode("ratio")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-pill text-sm font-medium transition-all ${
                  mode === "ratio"
                    ? "bg-brand-yellow text-black"
                    : "bg-surface-overlay border border-surface-border text-surface-muted"
                }`}
              >
                <Ratio className="w-4 h-4" />
                Calcular Proporção
              </button>
            </div>
          </div>

          {/* Dimensões da proporção */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-surface-muted mb-1 block">
                Largura (proporção)
              </label>
              <input
                type="number"
                value={ratioW}
                onChange={(e) => {
                  const w = parseInt(e.target.value) || 1;
                  setRatioW(w);
                  if (mode === "ratio") setPixelW(Math.round(pixelH * (w / ratioH)));
                }}
                className="input-dark"
                min={1}
              />
            </div>
            <div>
              <label className="text-xs text-surface-muted mb-1 block">
                Altura (proporção)
              </label>
              <input
                type="number"
                value={ratioH}
                onChange={(e) => {
                  const h = parseInt(e.target.value) || 1;
                  setRatioH(h);
                  if (mode === "ratio") setPixelH(Math.round(pixelW * (h / ratioW)));
                }}
                className="input-dark"
                min={1}
              />
            </div>
          </div>

          {/* Dimensões em pixels */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-surface-muted mb-1 block">
                Largura (pixels)
              </label>
              <input
                type="number"
                value={pixelW}
                onChange={(e) => {
                  const w = parseInt(e.target.value) || 64;
                  setPixelW(w);
                  if (mode === "size") setPixelH(Math.round(w * (ratioH / ratioW)));
                }}
                className="input-dark"
                min={SIZE_LIMITS.min}
                max={SIZE_LIMITS.max}
              />
            </div>
            <div>
              <label className="text-xs text-surface-muted mb-1 block">
                Altura (pixels)
              </label>
              <input
                type="number"
                value={pixelH}
                onChange={(e) => {
                  const h = parseInt(e.target.value) || 64;
                  setPixelH(h);
                  if (mode === "size") setPixelW(Math.round(h * (ratioW / ratioH)));
                }}
                className="input-dark"
                min={SIZE_LIMITS.min}
                max={SIZE_LIMITS.max}
              />
            </div>
          </div>

          {/* Preview visual da proporção */}
          <div className="flex flex-col items-center gap-2 py-4">
            <p className="text-xs text-surface-muted">Visualização da Proporção de Tela</p>
            <div className="flex items-center justify-center w-full h-48 bg-surface-overlay rounded-xl border border-surface-border">
              <div
                style={{
                  width: previewStyle.width,
                  height: previewStyle.height,
                  backgroundColor: "rgba(255, 221, 0, 0.15)",
                  border: "2px solid #FFDD00",
                  borderRadius: 4,
                }}
              />
            </div>
          </div>

          {/* Info de limites */}
          <p className="text-xs text-surface-muted flex items-center gap-1.5">
            <span className="text-brand-yellow">ⓘ</span>
            Limite de tamanho: mín. {SIZE_LIMITS.min} px · máx. {SIZE_LIMITS.max} px
          </p>
        </div>

        {/* Aplicar */}
        <div className="p-5 border-t border-surface-border">
          <button onClick={handleApply} className="pill-button-primary w-full py-3 text-sm">
            Aplicar {pixelW} × {pixelH}
          </button>
        </div>
      </div>
    </div>
  );
}
