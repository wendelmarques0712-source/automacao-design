"use client";

import { Calculator, Check } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { FORMAT_PRESETS_99 } from "@/lib/formats/presets";

export function FormatSelector() {
  const selectedFormats = useAppStore((s) => s.selectedFormats);
  const toggleFormat = useAppStore((s) => s.toggleFormat);
  const selectAllFormats = useAppStore((s) => s.selectAllFormats);
  const clearFormats = useAppStore((s) => s.clearFormats);
  const setCalculatorOpen = useAppStore((s) => s.setCalculatorOpen);

  const allSelected = selectedFormats.length === FORMAT_PRESETS_99.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Tamanho da Imagem</h3>
          <p className="text-xs text-surface-muted mt-0.5">
            {selectedFormats.length} formato(s) selecionado(s)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() =>
              allSelected ? clearFormats() : selectAllFormats(FORMAT_PRESETS_99)
            }
            className="text-xs text-brand-yellow hover:underline"
          >
            {allSelected ? "Limpar" : "Selecionar todos"}
          </button>
          <button
            onClick={() => setCalculatorOpen(true)}
            className="p-1.5 rounded-lg bg-surface-overlay border border-surface-border hover:border-brand-yellow/50 transition-colors"
            title="Calculadora de tamanhos"
          >
            <Calculator className="w-4 h-4 text-brand-yellow" />
          </button>
        </div>
      </div>

      {/* Grid de formatos 99 */}
      <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
        {FORMAT_PRESETS_99.map((format) => {
          const isSelected = selectedFormats.some((f) => f.id === format.id);
          return (
            <button
              key={format.id}
              onClick={() => toggleFormat(format)}
              className={`relative text-left p-3 rounded-xl border transition-all ${
                isSelected
                  ? "border-brand-yellow bg-brand-yellow/5"
                  : "border-surface-border bg-surface-overlay hover:border-brand-yellow/30"
              }`}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-brand-yellow flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-black" />
                </div>
              )}
              <p className="text-xs font-semibold text-white pr-5 leading-tight">
                {format.name}
              </p>
              <p className="text-[10px] text-surface-muted mt-1">
                {format.width} × {format.height} px
              </p>
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded-pill text-[10px] bg-surface-raised text-brand-yellow border border-brand-yellow/20">
                {format.ratio}
              </span>
            </button>
          );
        })}
      </div>

      {/* Formatos customizados adicionados */}
      {selectedFormats
        .filter((f) => f.category === "custom")
        .map((format) => (
          <div
            key={format.id}
            className="flex items-center justify-between p-2 rounded-lg border border-brand-yellow/30 bg-brand-yellow/5"
          >
            <span className="text-xs text-brand-yellow">
              {format.name} — {format.width}×{format.height}
            </span>
            <button
              onClick={() => toggleFormat(format)}
              className="text-xs text-surface-muted hover:text-white"
            >
              Remover
            </button>
          </div>
        ))}
    </div>
  );
}
