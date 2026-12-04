/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Same values as COLORS in src/lib/theme.ts; keep the two in step.
      // Inside a franchise the accent is the team's colour, which classes can't follow: use useTheme() there.
      colors: {
        bg: "#F1F3F7",
        surface: "#FFFFFF",
        raised: "#F7F8FA",
        line: "#DDE1E8",
        fg: "#0F172A",
        muted: "#475569",
        faint: "#94A3B8",
        accent: "#2563EB",
        "on-accent": "#FFFFFF",
        danger: "#DC2626",
        warning: "#B45309",
        success: "#15803D",
      },
    },
  },
  plugins: [],
};
