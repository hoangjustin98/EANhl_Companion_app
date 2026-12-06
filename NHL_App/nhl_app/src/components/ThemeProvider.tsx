import { DefaultTheme, ThemeProvider as NavigationThemeProvider } from "expo-router";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import { COLORS, editAccent, readableText, teamAccent, type Palette } from "@/lib/theme";

/** `editColors` is the palette for edit-mode highlights, with the team's secondary as the accent. */
type Theme = { colors: Palette; editColors: Palette };

const ThemeContext = createContext<Theme>({ colors: COLORS, editColors: COLORS });

/** The current colours, with the franchise's team accent when inside one. */
export function useTheme(): Theme {
  return useContext(ThemeContext);
}

const NAVIGATION_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.accent,
    background: COLORS.bg,
    card: COLORS.surface,
    text: COLORS.fg,
    border: COLORS.line,
    notification: COLORS.danger,
  },
};

/** The app's colours for the navigation header, tab bar and screen backgrounds. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <NavigationThemeProvider value={NAVIGATION_THEME}>{children}</NavigationThemeProvider>;
}

type TeamThemeProviderProps = { primary: string; secondary: string | null; children: ReactNode };

function withAccent(accent: string): Palette {
  return { ...COLORS, accent, onAccent: readableText(accent) };
}

/** Inside a franchise: its team colour replaces the accent. */
export function TeamThemeProvider({ primary, secondary, children }: TeamThemeProviderProps) {
  const accent = teamAccent(primary, secondary);
  const edit = editAccent(primary, secondary);
  const team = useMemo(() => ({ colors: withAccent(accent), editColors: withAccent(edit) }), [accent, edit]);
  return <ThemeContext.Provider value={team}>{children}</ThemeContext.Provider>;
}

/** While `active`, everything inside uses the edit-mode accent. */
export function EditTheme({ active, children }: { active: boolean; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => (active ? { ...theme, colors: theme.editColors } : theme), [active, theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
