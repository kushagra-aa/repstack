export const darkColors = {
  background: "#0A0A0A", surface: "#161616", border: "#303034", text: "#F8F8F8",
  muted: "#A9A2AE", accent: "#A855F7", green: "#10B981", danger: "#FF6B6B",
};

export const lightColors: typeof darkColors = {
  background: "#EEF0F3", surface: "#FFFFFF", border: "#D4D4D8", text: "#18181B",
  muted: "#52525B", accent: "#7E22CE", green: "#047857", danger: "#B42332",
};

const lightOverrides: Record<string, string> = {
  "#0A0A0A": lightColors.background, "#0D0D0D": lightColors.background, "#080808": lightColors.background,
  "#161616": lightColors.surface, "#111113": lightColors.surface, "#121212": "#F4F4F5",
  "#121214": lightColors.surface, "#222226": "#E4E4E7", "#242126": "#E4E4E7", "#222224": "#E4E4E7",
  "#303034": lightColors.border, "#2E2E30": lightColors.border, "#38343B": lightColors.border,
  "#F8F8F8": lightColors.text, "#C4BEC8": lightColors.muted, "#A9A2AE": lightColors.muted,
  "#A855F7": lightColors.accent, "#10B981": lightColors.green, "#FF6B6B": lightColors.danger,
  "#351650": "#F3E8FF", "#572785": "#E9D5FF", "#59377A": "#D8B4FE", "#29232F": "#F3E8FF",
  "#216347": "#86C9AA", "#103126": "#ECFDF5", "#145638": "#D1FAE5",
  "#10271F": "#D1FAE5", "#292929": "#E4E4E7", "#39333F": "#D8B4FE",
};

export function resolveColor(value: string, mode: "dark" | "light") {
  if (mode === "dark") return value;
  const normalized = value.toUpperCase();
  const base = normalized.slice(0, 7);
  const replacement = lightOverrides[base];
  return replacement ? replacement + normalized.slice(7) : value;
}

export function resolveStyles<T extends Record<string, object>>(styles: T, mode: "dark" | "light"): T {
  if (mode === "dark") return styles;
  return Object.fromEntries(Object.entries(styles).map(([name, style]) => [name,
    Object.fromEntries(Object.entries(style).map(([key, value]) => [key,
      typeof value === "string" && value.startsWith("#") ? resolveColor(value, mode) : value])),
  ])) as T;
}
