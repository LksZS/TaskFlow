import type { Config } from "tailwindcss";

type Preset = Partial<Config>;
import animate from "tailwindcss-animate";

/**
 * Preset compartilhado do design system TaskFlow.
 *
 * Consumido por `apps/web/tailwind.config.ts` (e por qualquer app futuro) para
 * garantir tokens semânticos, tipografia e animações idênticos entre produtos.
 * Os valores HSL vivem em CSS variables definidas em `globals.css`.
 */
const preset: Preset = {
  darkMode: "class",
  theme: {
    container: { center: true, padding: "2rem", screens: { "2xl": "1400px" } },
    extend: {
      fontFamily: {
        sans: ["Inter Variable", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono Variable", "ui-monospace", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        sidebar: { DEFAULT: "hsl(var(--sidebar))", foreground: "hsl(var(--sidebar-foreground))" },
        surface: { 1: "hsl(var(--surface-1))", 2: "hsl(var(--surface-2))" },
        brand: {
          50: "#eef4ff", 100: "#dbe7ff", 200: "#bed3ff", 300: "#92b5ff",
          400: "#5f8dff", 500: "#3b66f6", 600: "#2747e8", 700: "#1f36d1",
          800: "#212fa8", 900: "#202e85", 950: "#171f4f",
        },
        mint: { 400: "#4ade9c", 500: "#22c58a", 600: "#12a873" },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "calc(var(--radius) + 6px)",
      },
      boxShadow: {
        glow: "0 0 0 1px hsl(var(--border)), 0 20px 40px -20px rgba(15,23,42,.35)",
        card: "0 1px 2px rgba(15,23,42,.04), 0 8px 24px -12px rgba(15,23,42,.12)",
        float: "0 24px 60px -24px rgba(15,23,42,.35), 0 2px 8px rgba(15,23,42,.06)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        aurora: {
          "0%,100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(.8)", opacity: "0.8" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        "fade-up": "fade-up .5s cubic-bezier(.16,1,.3,1) both",
        "fade-in": "fade-in .4s ease both",
        aurora: "aurora 12s ease infinite",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(.2,.8,.4,1) infinite",
        marquee: "marquee 32s linear infinite",
      },
    },
  },
  plugins: [animate],
};

export default preset;
