"use client";

import { useAppStore } from "@/store/app-store";
import { EditableCanvas } from "./EditableCanvas";
import { Download, Pencil, ImageIcon } from "lucide-react";

/**
 * Grid de previews dos canvas editáveis por formato.
 * Cada card representa um formato desdobrado — clicável para edição inline.
 */
export function CanvasPreviewGrid() {
  const canvasStates = useAppStore((s) => s.canvasStates);
  const activeFormatId = useAppStore((s) => s.activeFormatId);
  const setActiveFormatId = useAppStore((s) => s.setActiveFormatId);
  const updateCanvasLayout = useAppStore((s) => s.updateCanvasLayout);

  const states = Object.values(canvasStates);

  if (states.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-surface-overlay flex items-center justify-center mb-4">
          <ImageIcon className="w-8 h-8 text-surface-muted" />
        </div>
        <h3 className="text-lg font-semibold text-surface-muted">
          Nenhum formato gerado ainda
        </h3>
        <p className="text-sm text-surface-muted/60 mt-2 max-w-sm">
          Selecione os formatos desejados e clique em &quot;Gerar KV&quot; ou
          &quot;Desdobrar&quot; para ver os canvas editáveis aqui.
        </p>
      </div>
    );
  }

  const activeState = activeFormatId
    ? canvasStates[activeFormatId]
    : null;

  // Modo edição expandido
  if activeState) {
    const maxScale = Math.min(
      600 / activeState.layout.format.width,
      500 / activeState.layout.format.height,
      1
    );

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">{activeState.layout.format.name}</h2>
            <p className="text-xs text-surface-muted">
              {activeState.layout.format.width} × {activeState.layout.format.height} px
              — Clique nos elementos para editar
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveFormatId(null)}
              className="pill-button-secondary px-4 py-2 text-xs"
            >
              Voltar ao grid
            </button>
            <button
              onClick={() => handleExport(activeState.layout)}
              className="pill-button-primary px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar PNG
            </button>
          </div>
        </div>

        <div className="flex justify-center p-6 bg-surface-overlay rounded-xl border border-surface-border">
          <EditableCanvas
            layout={activeState.layout}
            scale={maxScale}
            interactive
            onElementChange={(elementId, changes) => {
              const updatedElements = activeState.layout.elements.map((el) =>
                el.id.includes(elementId) ? { ...el, ...changes } : el
              );
              updateCanvasLayout(activeState.formatId, {
                ...activeState.layout,
                elements: updatedElements,
              });
            }}
          />
        </div>
      </div>
    );
  }

  // Grid de thumbnails
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-surface-muted">
        {states.length} formato(s) — clique para editar
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {states.map((state) => {
          const thumbScale = Math.min(
            280 / state.layout.format.width,
            200 / state.layout.format.height,
            1
          );

          return (
            <button
              key={state.formatId}
              onClick={() => setActiveFormatId(state.formatId)}
              className="surface-card p-4 text-left hover:border-brand-yellow/40 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold">{state.layout.format.name}</p>
                  <p className="text-[10px] text-surface-muted">
                    {state.layout.format.width} × {state.layout.format.height}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Pencil className="w-3.5 h-3.5 text-brand-yellow" />
                  <span className="text-[10px] text-brand-yellow">Editar</span>
                </div>
              </div>
              <div className="flex justify-center bg-surface-overlay rounded-lg p-2 overflow-hidden">
                <EditableCanvas
                  layout={state.layout}
                  scale={thumbScale}
                  interactive={false}
                />
              </div>
              {state.isDirty && (
                <span className="inline-block mt-2 px-2 py-0.5 rounded-pill text-[10px] bg-brand-yellow/10 text-brand-yellow">
                  Editado
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Exporta canvas como PNG — usa Fabric.js toDataURL */
function handleExport(layout: import("@/types").AdaptedLayout) {
  const canvas = document.createElement("canvas");
  canvas.width = layout.format.width;
  canvas.height = layout.format.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = layout.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const el of layout.elements) {
    if (el.type === "text" || el.type === "button") {
      ctx.font = `${el.fontSize ?? 16}px Montserrat, sans-serif`;
      ctx.fillStyle = el.fill ?? "#000000";
      ctx.fillText(el.content ?? "", el.x, el.y + (el.fontSize ?? 16));

      if (el.type === "button" && el.backgroundColor) {
        const btnH = el.height;
        ctx.fillStyle = el.backgroundColor;
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, btnH, btnH / 2);
        ctx.fill();
        ctx.fillStyle = el.fill ?? "#000000";
        ctx.textAlign = "center";
        ctx.fillText(el.content ?? "", el.x + el.width / 2, el.y + btnH / 2 + 5);
        ctx.textAlign = "start";
      }
    }
  }

  const link = document.createElement("a");
  link.download = `99pay-${layout.format.id}-${layout.format.width}x${layout.format.height}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
