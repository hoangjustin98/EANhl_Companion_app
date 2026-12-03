import { DefaultTheme, ThemeProvider as NavigationThemeProvider } from "expo-router";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import { COLORS, readableText, teamAccent, type Palette } from "@/lib/theme";

type Theme = { colors: Palette };

const ThemeContext = createContext<Theme>({ colors: COLORS });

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

/** Inside a franchise: its team colour replaces the accent. */
export function TeamThemeProvider({ primary, secondary, children }: TeamThemeProviderProps) {
  const accent = teamAccent(primary, secondary);
  const team = useMemo(() => ({ colors: { ...COLORS, accent, onAccent: readableText(accent) } }), [accent]);
  return <ThemeContext.Provider value={team}>{children}</ThemeContext.Provider>;
}
