/**
 * 99Pay Brand Guidelines — Constantes oficiais
 * Fonte: Brandbook 99Pay (260303_99Pay_Brandbook_PTBR)
 *
 * Estas constantes alimentam o Gatekeeper e todos os componentes visuais.
 */

/** Cores de fundo permitidas (regra inegociável) */
export const ALLOWED_BACKGROUND_COLORS = {
  amarelo99: { hex: "#FFDD00", label: "Amarelo 99" },
  laranja: { hex: "#EC7725", label: "Laranja" },
  cinzaClaro: { hex: "#F2F2F2", label: "Cinza Claro" },
  branco: { hex: "#FFFFFF", label: "Branco" },
} as const;

export type BackgroundColorKey = keyof typeof ALLOWED_BACKGROUND_COLORS;

/** Paleta completa para elementos gráficos (sem verde predominante, sem preto em destaque) */
export const BRAND_COLORS = {
  ...ALLOWED_BACKGROUND_COLORS,
  preto: { hex: "#000000", label: "Preto (uso restrito)" },
} as const;

/** Tipografia exclusiva da marca */
export const BRAND_FONT = "Montserrat";

/** Palavras-chave bloqueadas pelo Gatekeeper (Flat Design obrigatório) */
export const BLOCKED_KEYWORDS = [
  "3d",
  "3-d",
  "tridimensional",
  "degradê",
  "degrade",
  "gradient",
  "gradiente",
  "sombra",
  "sombras",
  "shadow",
  "shadows",
  "drop shadow",
  "profundidade",
  "depth",
  "volume",
  "volumétrico",
  "volumetric",
  "realista",
  "realistic",
  "emboss",
  "bevel",
  "neumorphism",
  "neumorfismo",
  "glassmorphism",
] as const;

/** Cores proibidas como predominantes */
export const RESTRICTED_COLORS = {
  green: ["#00FF00", "#008000", "#22C55E", "#10B981", "#059669", "#16A34A"],
  blackAsHighlight: ["#000000", "#111111", "#1a1a1a"],
} as const;

/** Estilo de botão obrigatório: pill shape (border-radius 9999px) */
export const BUTTON_STYLE = {
  borderRadius: "9999px",
  boxShadow: "none",
  border: "none",
} as const;

/** Limites da calculadora de tamanhos personalizados */
export const SIZE_LIMITS = {
  min: 64,
  max: 4096,
} as const;

/** Proporções comuns para referência (calculadora) */
export const COMMON_RATIOS = [
  { label: "Instagram square", ratio: "1:1", width: 1080, height: 1080 },
  { label: "Instagram portrait", ratio: "4:5", width: 1080, height: 1350 },
  { label: "Story / Reel / TikTok", ratio: "9:16", width: 1080, height: 1920 },
  { label: "Facebook post", ratio: "≈1.91:1", width: 1200, height: 630 },
  { label: "Pinterest pin", ratio: "2:3", width: 1000, height: 1500 },
  { label: "Twitter / X post", ratio: "16:9", width: 1600, height: 900 },
  { label: "YouTube thumbnail", ratio: "16:9", width: 1280, height: 720 },
  { label: "Desktop Full HD", ratio: "16:9", width: 1920, height: 1080 },
  { label: "Post Landscape 16:9", ratio: "16:9", width: 1920, height: 1080 },
] as const;
