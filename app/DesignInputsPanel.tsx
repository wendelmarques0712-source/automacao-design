"use client";

import { ALLOWED_BACKGROUND_COLORS } from "@/lib/brand/constants";
import { useAppStore } from "@/store/app-store";

const GRAPHIC_ELEMENTS = [
  "Ícone Pix",
  "Ícone Carteira",
  "Moeda/Dinheiro",
  "Celular/App",
  "Cartão",
  "Escudo/Segurança",
  "Seta",
  "Logo 99Pay",
];

export function DesignInputsPanel() {
  const design = useAppStore((s) => s.design);
  const setDesign = useAppStore((s) => s.setDesign);

  const bgColors = Object.entries(ALLOWED_BACKGROUND_COLORS);

  const toggleElement = (el: string) => {
    const current = design.graphicElements;
    setDesign({
      graphicElements: current.includes(el)
        ? current.filter((e) => e !== el)
        : [...current, el],
    });
  };

  return (
    <div className="space-y-4">
      {/* Cores de fundo */}
      <div>
        <label className="text-xs font-semibold text-surface-muted mb-2 block">
          Cor de Fundo
        </label>
        <div className="grid grid-cols-2 gap-2">
          {bgColors.map(([key, color]) => (
            <button
              key={key}
              onClick={() => setDesign({ backgroundColor: color.hex })}
              className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${
                design.backgroundColor === color.hex
                  ? "border-brand-yellow ring-1 ring-brand-yellow/30"
                  : "border-surface-border hover:border-brand-yellow/30"
              }`}
            >
              <div
                className="w-6 h-6 rounded-full border border-surface-border"
                style={{ backgroundColor: color.hex }}
              />
              <span className="text-xs font-medium">{color.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cor de destaque / CTA */}
      <div>
        <label className="text-xs font-semibold text-surface-muted mb-2 block">
          Cor de Destaque (CTA)
        </label>
        <div className="flex gap-2">
          {bgColors.map(([key, color]) => (
            <button
              key={key}
              onClick={() => setDesign({ accentColor: color.hex })}
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                design.accentColor === color.hex
                  ? "border-brand-yellow scale-110"
                  : "border-surface-border hover:border-brand-yellow/50"
              }`}
              style={{ backgroundColor: color.hex }}
              title={color.label}
            />
          ))}
        </div>
      </div>

      {/* Elementos gráficos */}
      <div>
        <label className="text-xs font-semibold text-surface-muted mb-2 block">
          Elementos Gráficos
        </label>
        <div className="flex flex-wrap gap-1.5">
          {GRAPHIC_ELEMENTS.map((el) => (
            <button
              key={el}
              onClick={() => toggleElement(el)}
              className={
                design.graphicElements.includes(el)
                  ? "format-chip-active"
                  : "format-chip-inactive"
              }
            >
              {el}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
