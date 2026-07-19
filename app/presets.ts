/**
 * Formatos fixos 99Pay — lista oficial de desdobramentos in-app
 * Dimensões em pixels conforme especificação do time de design.
 */

export interface FormatPreset {
  id: string;
  name: string;
  width: number;
  height: number;
  ratio: string;
  category: "rides" | "wallet" | "pix" | "push" | "icon" | "custom";
}

export const FORMAT_PRESETS_99: FormatPreset[] = [
  {
    id: "popup-rides",
    name: "Popup Rides",
    width: 884,
    height: 1178,
    ratio: "≈3:4",
    category: "rides",
  },
  {
    id: "banner-during-trip",
    name: "Banner During Trip Rides",
    width: 710,
    height: 296,
    ratio: "≈2.4:1",
    category: "rides",
  },
  {
    id: "homepage-banner",
    name: "Homepage Banner",
    width: 670,
    height: 272,
    ratio: "≈2.5:1",
    category: "rides",
  },
  {
    id: "floating-icon",
    name: "Floating Icon",
    width: 140,
    height: 140,
    ratio: "1:1",
    category: "icon",
  },
  {
    id: "banner-home-99pay",
    name: "Banner Home 99Pay",
    width: 670,
    height: 175,
    ratio: "≈3.8:1",
    category: "wallet",
  },
  {
    id: "popup-wallet",
    name: "Popup Wallet",
    width: 534,
    height: 712,
    ratio: "≈3:4",
    category: "wallet",
  },
  {
    id: "banner-pix-home",
    name: "Banner Pix Home Page",
    width: 710,
    height: 176,
    ratio: "≈4:1",
    category: "pix",
  },
  {
    id: "push-image-wording",
    name: "Push-Image & Wording",
    width: 710,
    height: 264,
    ratio: "≈2.7:1",
    category: "push",
  },
  {
    id: "wallet-bubble",
    name: "Wallet Bubble",
    width: 66,
    height: 66,
    ratio: "1:1",
    category: "icon",
  },
  {
    id: "pix-changing-banner",
    name: "Pix Changing Banner",
    width: 224,
    height: 686,
    ratio: "≈1:3",
    category: "pix",
  },
];

export function getFormatById(id: string): FormatPreset | undefined {
  return FORMAT_PRESETS_99.find((f) => f.id === id);
}

export function createCustomFormat(
  width: number,
  height: number,
  name?: string
): FormatPreset {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  const ratio = `${width / divisor}:${height / divisor}`;

  return {
    id: `custom-${width}x${height}`,
    name: name ?? `Personalizado ${width}×${height}`,
    width,
    height,
    ratio,
    category: "custom",
  };
}
