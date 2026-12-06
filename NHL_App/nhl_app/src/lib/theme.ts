export type Palette = {
  bg: string;
  surface: string;
  /** Inputs and other surfaces that sit on a card. */
  raised: string;
  line: string;
  fg: string;
  muted: string;
  faint: string;
  accent: string;
  /** Text and icons drawn on the accent. */
  onAccent: string;
  danger: string;
  warning: string;
  success: string;
};

export const DEFAULT_TEAM_COLOR = "#2563EB";

// tailwind.config.js repeats these values for the colour classes; keep the two in step.
export const COLORS: Palette = {
  bg: "#F1F3F7",
  surface: "#FFFFFF",
  raised: "#F7F8FA",
  line: "#DDE1E8",
  fg: "#0F172A",
  muted: "#475569",
  faint: "#94A3B8",
  accent: DEFAULT_TEAM_COLOR,
  onAccent: "#FFFFFF",
  danger: "#DC2626",
  warning: "#B45309",
  success: "#15803D",
};

export type TeamPreset = { label: string; primary: string; secondary: string | null };

// Colour pairs from real NHL palettes, named only by colour: team names and logos are trademarks.
// Near-identical pairs are merged.
export const TEAM_PRESETS: readonly TeamPreset[] = [
  { label: "Classic Blue", primary: DEFAULT_TEAM_COLOR, secondary: null },
  { label: "Gold & Black", primary: "#FFB81C", secondary: "#000000" },
  { label: "Black & Gold", primary: "#000000", secondary: "#FCB514" },
  { label: "Royal Blue & Gold", primary: "#003087", secondary: "#FFB81C" },
  { label: "Gold & Navy", primary: "#FFB81C", secondary: "#041E42" },
  { label: "Red & White", primary: "#CE1126", secondary: "#FFFFFF" },
  { label: "Red & Black", primary: "#CE1126", secondary: "#000000" },
  { label: "Red & Navy", primary: "#C8102E", secondary: "#041E42" },
  { label: "Red & Blue", primary: "#AF1E2D", secondary: "#192168" },
  { label: "Red & Old Gold", primary: "#DA1A32", secondary: "#B79257" },
  { label: "Red & Gold", primary: "#D2001C", secondary: "#FAAF19" },
  { label: "Blue & White", primary: "#002868", secondary: "#FFFFFF" },
  { label: "Navy & White", primary: "#00205B", secondary: "#FFFFFF" },
  { label: "Navy & Red", primary: "#041E42", secondary: "#AC162C" },
  { label: "Union Blue & Red", primary: "#002654", secondary: "#CE1126" },
  { label: "Blue & Red", primary: "#0038A8", secondary: "#CE1126" },
  { label: "Royal Blue & Orange", primary: "#00539B", secondary: "#F47D30" },
  { label: "Navy & Orange", primary: "#041E42", secondary: "#FF4C00" },
  { label: "Orange & Black", primary: "#F74902", secondary: "#000000" },
  { label: "Burgundy & Blue", primary: "#6F263D", secondary: "#236192" },
  { label: "Green & Silver", primary: "#006847", secondary: "#8F8F8C" },
  { label: "Forest Green & Red", primary: "#154734", secondary: "#A6192E" },
  { label: "Navy & Green", primary: "#00205B", secondary: "#00843D" },
  { label: "Black & Sky Blue", primary: "#010101", secondary: "#69B3E7" },
  { label: "Black & Silver", primary: "#111111", secondary: "#A2AAAD" },
  { label: "Teal & Burnt Orange", primary: "#006D75", secondary: "#EA7200" },
  { label: "Deep Blue & Ice Blue", primary: "#001628", secondary: "#99D9D9" },
  { label: "Steel Grey & Gold", primary: "#333F42", secondary: "#B4975A" },
];

export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// WCAG relative luminance and contrast ratio.
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** White or near-black, whichever reads better on `background`. */
export function readableText(background: string): string {
  return contrast(background, "#FFFFFF") >= contrast(background, "#0F172A") ? "#FFFFFF" : "#0F172A";
}

const MIN_ACCENT_CONTRAST = 3;

/**
 * The team colour that stands out more against the white cards, used for buttons and highlights.
 * If neither colour reaches 3:1 (e.g. a white-and-yellow team), the app's own blue is used.
 */
export function teamAccent(primary: string, secondary: string | null): string {
  const best = [primary, secondary]
    .filter((c): c is string => c !== null)
    .reduce((a, b) => (contrast(b, COLORS.surface) > contrast(a, COLORS.surface) ? b : a));
  return contrast(best, COLORS.surface) >= MIN_ACCENT_CONTRAST ? best : COLORS.accent;
}

// Below this a colour is close enough to white to vanish on the cards.
const MIN_EDIT_CONTRAST = 1.25;

/** The colour for edit-mode highlights: the secondary, even a light one, unless it's nearly white. */
export function editAccent(primary: string, secondary: string | null): string {
  return secondary !== null && contrast(secondary, COLORS.surface) >= MIN_EDIT_CONTRAST
    ? secondary
    : teamAccent(primary, secondary);
}
