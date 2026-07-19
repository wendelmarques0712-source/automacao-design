/**
 * Layout Engine — Motor de desdobramento responsivo
 *
 * Recebe elementos detectados/gerados e adapta o layout para cada formato,
 * reorganizando textos, botões e imagens de forma proporcional.
 *
 * O resultado NÃO é uma imagem estática — retorna CanvasElement[] editáveis
 * que serão renderizados no Fabric.js canvas por formato.
 */

import type { FormatPreset } from "@/lib/formats/presets";
import type { AdaptedLayout, CanvasElement, CopyInputs } from "@/types";
import { getBrandFontFamily } from "@/lib/brand/gatekeeper";

interface SourceContent {
  copy: CopyInputs;
  backgroundColor: string;
  accentColor: string;
  detectedElements?: CanvasElement[];
}

type LayoutStrategy = "vertical-stack" | "horizontal-split" | "compact" | "banner";

/** Determina estratégia de layout com base na proporção do formato */
function getLayoutStrategy(format: FormatPreset): LayoutStrategy {
  const ratio = format.width / format.height;

  if (ratio >= 3) return "banner";
  if (ratio <= 0.5) return "vertical-stack";
  if (ratio >= 1.5 && ratio < 3) return "horizontal-split";
  if (format.width <= 100) return "compact";
  return "horizontal-split";
}

/** Escala fonte proporcionalmente ao tamanho do formato */
function scaleFontSize(baseSize: number, format: FormatPreset): number {
  const baseArea = 884 * 1178; // Referência: Popup Rides
  const formatArea = format.width * format.height;
  const scale = Math.sqrt(formatArea / baseArea);
  return Math.max(8, Math.round(baseSize * scale));
}

/** Converte posição relativa (0-1) para pixels absolutos */
function toAbsolute(
  element: CanvasElement,
  format: FormatPreset
): CanvasElement {
  const isRelative = element.x <= 1 && element.y <= 1;

  if (!isRelative) return { ...element };

  return {
    ...element,
    x: Math.round(element.x * format.width),
    y: Math.round(element.y * format.height),
    width: Math.round(element.width * format.width),
    height: Math.round(element.height * format.height),
    fontSize: element.fontSize
      ? scaleFontSize(element.fontSize, format)
      : undefined,
  };
}

/** Gera layout do zero a partir de copy (Workspace 1 / sem KV) */
function buildLayoutFromCopy(
  source: SourceContent,
  format: FormatPreset
): CanvasElement[] {
  const font = getBrandFontFamily();
  const strategy = getLayoutStrategy(format);
  const padding = Math.round(format.width * 0.06);
  const elements: CanvasElement[] = [];

  if (strategy === "banner") {
    // Layout horizontal estreito (banners)
    elements.push(
      {
        id: `${format.id}-header`,
        type: "text",
        content: source.copy.header || "99Pay",
        x: padding,
        y: Math.round(format.height * 0.15),
        width: Math.round(format.width * 0.2),
        height: Math.round(format.height * 0.3),
        fontSize: scaleFontSize(14, format),
        fontFamily: font,
        fill: "#000000",
      },
      {
        id: `${format.id}-headline`,
        type: "text",
        content: source.copy.headline || "Headline",
        x: Math.round(format.width * 0.25),
        y: Math.round(format.height * 0.1),
        width: Math.round(format.width * 0.45),
        height: Math.round(format.height * 0.5),
        fontSize: scaleFontSize(22, format),
        fontFamily: font,
        fill: "#000000",
      },
      {
        id: `${format.id}-cta`,
        type: "button",
        content: source.copy.destaque || "CTA",
        x: Math.round(format.width * 0.72),
        y: Math.round(format.height * 0.25),
        width: Math.round(format.width * 0.22),
        height: Math.round(format.height * 0.5),
        fontSize: scaleFontSize(14, format),
        fontFamily: font,
        fill: "#000000",
        backgroundColor: source.accentColor,
        borderRadius: 9999,
      }
    );
  } else if (strategy === "vertical-stack") {
    // Layout vertical (stories, popups estreitos)
    const blockHeight = format.height * 0.12;
    let yPos = padding;

    if (source.copy.header) {
      elements.push({
        id: `${format.id}-header`,
        type: "text",
        content: source.copy.header,
        x: padding,
        y: yPos,
        width: format.width - padding * 2,
        height: blockHeight,
        fontSize: scaleFontSize(16, format),
        fontFamily: font,
        fill: "#000000",
      });
      yPos += blockHeight + padding * 0.5;
    }

    elements.push({
      id: `${format.id}-headline`,
      type: "text",
      content: source.copy.headline || "Headline",
      x: padding,
      y: yPos,
      width: format.width - padding * 2,
      height: blockHeight * 2,
      fontSize: scaleFontSize(32, format),
      fontFamily: font,
      fill: "#000000",
    });
    yPos += blockHeight * 2 + padding * 0.5;

    if (source.copy.apoio) {
      elements.push({
        id: `${format.id}-apoio`,
        type: "text",
        content: source.copy.apoio,
        x: padding,
        y: yPos,
        width: format.width - padding * 2,
        height: blockHeight,
        fontSize: scaleFontSize(16, format),
        fontFamily: font,
        fill: "#333333",
      });
      yPos += blockHeight + padding;
    }

    const btnHeight = Math.max(32, Math.round(format.height * 0.06));
    elements.push({
      id: `${format.id}-cta`,
      type: "button",
      content: source.copy.destaque || "Saiba mais",
      x: padding,
      y: yPos,
      width: Math.round(format.width * 0.45),
      height: btnHeight,
      fontSize: scaleFontSize(14, format),
      fontFamily: font,
      fill: "#000000",
      backgroundColor: source.accentColor,
      borderRadius: 9999,
    });
  } else if (strategy === "compact") {
    // Ícones pequenos (66x66, 140x140)
    elements.push({
      id: `${format.id}-icon-text`,
      type: "text",
      content: source.copy.header?.slice(0, 3) || "99",
      x: Math.round(format.width * 0.15),
      y: Math.round(format.height * 0.25),
      width: Math.round(format.width * 0.7),
      height: Math.round(format.height * 0.5),
      fontSize: scaleFontSize(format.width <= 80 ? 20 : 28, format),
      fontFamily: font,
      fill: "#000000",
    });
  } else {
    // horizontal-split (padrão)
    elements.push(
      {
        id: `${format.id}-header`,
        type: "text",
        content: source.copy.header || "99Pay",
        x: padding,
        y: padding,
        width: Math.round(format.width * 0.4),
        height: Math.round(format.height * 0.1),
        fontSize: scaleFontSize(18, format),
        fontFamily: font,
        fill: "#000000",
      },
      {
        id: `${format.id}-headline`,
        type: "text",
        content: source.copy.headline || "Headline",
        x: padding,
        y: Math.round(format.height * 0.18),
        width: Math.round(format.width * 0.52),
        height: Math.round(format.height * 0.25),
        fontSize: scaleFontSize(36, format),
        fontFamily: font,
        fill: "#000000",
      },
      {
        id: `${format.id}-apoio`,
        type: "text",
        content: source.copy.apoio || "",
        x: padding,
        y: Math.round(format.height * 0.48),
        width: Math.round(format.width * 0.5),
        height: Math.round(format.height * 0.12),
        fontSize: scaleFontSize(16, format),
        fontFamily: font,
        fill: "#333333",
      },
      {
        id: `${format.id}-cta`,
        type: "button",
        content: source.copy.destaque || "Saiba mais",
        x: padding,
        y: Math.round(format.height * 0.65),
        width: Math.round(format.width * 0.3),
        height: Math.max(36, Math.round(format.height * 0.1)),
        fontSize: scaleFontSize(14, format),
        fontFamily: font,
        fill: "#000000",
        backgroundColor: source.accentColor,
        borderRadius: 9999,
      },
      {
        id: `${format.id}-hero`,
        type: "image",
        x: Math.round(format.width * 0.55),
        y: Math.round(format.height * 0.1),
        width: Math.round(format.width * 0.4),
        height: Math.round(format.height * 0.8),
      }
    );
  }

  return elements;
}

/** Adapta elementos detectados do KV para um novo formato (Workspace 2) */
function adaptDetectedElements(
  detected: CanvasElement[],
  format: FormatPreset,
  sourceFormat?: { width: number; height: number }
): CanvasElement[] {
  const refWidth = sourceFormat?.width ?? 884;
  const refHeight = sourceFormat?.height ?? 1178;
  const strategy = getLayoutStrategy(format);

  return detected.map((el) => {
    // Normaliza para 0-1 se ainda não estiver
    const relX = el.x <= 1 ? el.x : el.x / refWidth;
    const relY = el.y <= 1 ? el.y : el.y / refHeight;
    const relW = el.width <= 1 ? el.width : el.width / refWidth;
    const relH = el.height <= 1 ? el.height : el.height / refHeight;

    let adjusted = { ...el, id: `${format.id}-${el.id}` };

    // Reorganização responsiva por estratégia
    if (strategy === "banner" && el.type === "text" && el.id.includes("headline")) {
      adjusted = { ...adjusted, x: 0.25, y: 0.1, width: 0.45, height: 0.5 };
    } else if (strategy === "banner" && el.type === "button") {
      adjusted = { ...adjusted, x: 0.72, y: 0.25, width: 0.22, height: 0.5 };
    } else if (strategy === "vertical-stack" && el.type === "image") {
      adjusted = { ...adjusted, x: 0.1, y: 0.55, width: 0.8, height: 0.35 };
    } else if (strategy === "compact") {
      adjusted = {
        ...adjusted,
        x: 0.1,
        y: 0.2,
        width: 0.8,
        height: 0.6,
        fontSize: scaleFontSize(format.width <= 80 ? 18 : 24, format),
      };
    } else {
      adjusted = { ...adjusted, x: relX, y: relY, width: relW, height: relH };
    }

    return toAbsolute(adjusted, format);
  });
}

/**
 * Função principal — adapta conteúdo para um formato específico.
 * Usada por ambos os Workspaces.
 */
export function adaptLayoutForFormat(
  source: SourceContent,
  format: FormatPreset
): AdaptedLayout {
  const elements = source.detectedElements
    ? adaptDetectedElements(source.detectedElements, format)
    : buildLayoutFromCopy(source, format);

  return {
    format,
    elements,
    backgroundColor: source.backgroundColor,
  };
}

/**
 * Desdobra KV em múltiplos formatos de uma vez.
 * Retorna array de layouts editáveis (não imagens estáticas).
 */
export function expandToFormats(
  source: SourceContent,
  formats: FormatPreset[]
): AdaptedLayout[] {
  return formats.map((format) => adaptLayoutForFormat(source, format));
}
