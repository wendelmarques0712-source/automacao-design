"use client";

import { useEffect, useRef, useCallback } from "react";
import type { AdaptedLayout, CanvasElement } from "@/types";
import { getBrandFontFamily } from "@/lib/brand/gatekeeper";

interface EditableCanvasProps {
  layout: AdaptedLayout;
  scale?: number;
  onElementChange?: (elementId: string, changes: Partial<CanvasElement>) => void;
  interactive?: boolean;
}

/**
 * Canvas editável powered by Fabric.js
 *
 * Cada formato gera um canvas INDEPENDENTE e EDITÁVEL.
 * O usuário pode clicar em textos/botões e ajustar antes de exportar.
 *
 * Fabric.js é carregado dinamicamente (client-side only) para evitar SSR issues.
 */
export function EditableCanvas({
  layout,
  scale = 1,
  onElementChange,
  interactive = true,
}: EditableCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<{ dispose: () => void } | null>(null);

  const displayWidth = layout.format.width * scale;
  const displayHeight = layout.format.height * scale;

  const renderElements = useCallback(
    async (canvas: HTMLCanvasElement) => {
      const fabric = await import("fabric");
      const FabricCanvas = fabric.Canvas;

      if (fabricRef.current) {
        fabricRef.current.dispose();
      }

      const fc = new FabricCanvas(canvas, {
        width: displayWidth,
        height: displayHeight,
        backgroundColor: layout.backgroundColor,
        selection: interactive,
      });

      fabricRef.current = fc;

      for (const el of layout.elements) {
        const sx = el.x * scale;
        const sy = el.y * scale;
        const sw = el.width * scale;
        const sh = el.height * scale;

        if (el.type === "text") {
          const text = new fabric.FabricText(el.content ?? "", {
            left: sx,
            top: sy,
            fontSize: (el.fontSize ?? 16) * scale,
            fontFamily: el.fontFamily ?? getBrandFontFamily(),
            fill: el.fill ?? "#000000",
            selectable: interactive,
            editable: interactive,
          });
          fc.add(text);
        } else if (el.type === "button") {
          const btnHeight = sh;
          const rect = new fabric.Rect({
            left: sx,
            top: sy,
            width: sw,
            height: btnHeight,
            fill: el.backgroundColor ?? "#FFDD00",
            rx: btnHeight / 2,
            ry: btnHeight / 2,
            selectable: interactive,
          });

          const label = new fabric.FabricText(el.content ?? "CTA", {
            left: sx + sw / 2,
            top: sy + btnHeight / 2,
            fontSize: (el.fontSize ?? 14) * scale,
            fontFamily: el.fontFamily ?? getBrandFontFamily(),
            fill: el.fill ?? "#000000",
            originX: "center",
            originY: "center",
            selectable: false,
          });

          fc.add(rect, label);
        } else if (el.type === "image") {
          const placeholder = new fabric.Rect({
            left: sx,
            top: sy,
            width: sw,
            height: sh,
            fill: "rgba(255, 221, 0, 0.08)",
            stroke: "#FFDD00",
            strokeWidth: 1,
            strokeDashArray: [4, 4],
            selectable: interactive,
          });
          fc.add(placeholder);
        }
      }

      if (interactive && onElementChange) {
        fc.on("object:modified", (e) => {
          const obj = e.target;
          if (!obj) return;

          onElementChange(String(obj.type), {
            x: (obj.left ?? 0) / scale,
            y: (obj.top ?? 0) / scale,
            fill: typeof obj.fill === "string" ? obj.fill : undefined,
          });
        });
      }

      fc.renderAll();
    },
    [layout, scale, displayWidth, displayHeight, interactive, onElementChange]
  );

  useEffect(() => {
    if (!canvasRef.current) return;
    renderElements(canvasRef.current);

    return () => {
      fabricRef.current?.dispose();
    };
  }, [renderElements]);

  return (
    <div className="canvas-wrapper inline-block">
      <canvas ref={canvasRef} />
    </div>
  );
}
