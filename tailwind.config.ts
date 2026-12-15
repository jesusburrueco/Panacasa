import type { Config } from "tailwindcss";

/**
 * Design system "PanAcasa Fresh": interfaz de delivery moderna.
 * - Superficies blancas y grises neutros, texto casi negro.
 * - Verde esmeralda como color de marca (CTAs, estados activos, precios).
 * - Naranja como acento (promos, hora limite, contadores).
 * - Tipografia sans geometrica (Plus Jakarta Sans titulos / Inter cuerpo).
 *
 * Los nombres de token se mantienen (primary, surface, on-surface...) para
 * que toda la app, incluido el admin, tome el nuevo estilo.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#ffffff",
          dim: "#dcdfe3",
          bright: "#ffffff",
          "container-lowest": "#ffffff",
          "container-low": "#f7f7f8",
          container: "#f1f2f4",
          "container-high": "#e9eaed",
          "container-highest": "#e2e4e8",
          variant: "#eef0f2",
        },
        "surface-tint": "#00a67e",
        "on-surface": {
          DEFAULT: "#111317",
          variant: "#5b616b",
        },
        "inverse-surface": "#111317",
        "inverse-on-surface": "#f7f7f8",
        outline: {
          DEFAULT: "#8a9099",
          variant: "#e2e4e8",
        },
        primary: {
          DEFAULT: "#00a67e",
          container: "#00805f",
        },
        "on-primary": {
          DEFAULT: "#ffffff",
          container: "#ffffff",
        },
        "inverse-primary": "#5fe0b8",
        secondary: {
          DEFAULT: "#111317",
          container: "#f1f2f4",
        },
        "on-secondary": {
          DEFAULT: "#ffffff",
          container: "#111317",
        },
        tertiary: {
          DEFAULT: "#e8590c",
          container: "#fff0e0",
        },
        "on-tertiary": {
          DEFAULT: "#ffffff",
          container: "#8a3200",
        },
        error: {
          DEFAULT: "#d92d20",
          container: "#fee4e2",
        },
        "on-error": {
          DEFAULT: "#ffffff",
          container: "#912018",
        },
        "primary-fixed": {
          DEFAULT: "#ddf6ee",
          dim: "#a7e8d3",
        },
        "on-primary-fixed": {
          DEFAULT: "#002117",
          variant: "#00513d",
        },
        "secondary-fixed": {
          DEFAULT: "#f1f2f4",
          dim: "#dcdfe3",
        },
        "on-secondary-fixed": {
          DEFAULT: "#111317",
          variant: "#3d424a",
        },
        "tertiary-fixed": {
          DEFAULT: "#ffe8cc",
          dim: "#ffc078",
        },
        "on-tertiary-fixed": {
          DEFAULT: "#3d1600",
          variant: "#8a3200",
        },
        background: "#ffffff",
        "on-background": "#111317",
      },
      fontFamily: {
        // `font-serif` se mantiene como alias de la fuente de titulos.
        serif: ["var(--font-heading)", "Helvetica", "Arial", "sans-serif"],
        heading: ["var(--font-heading)", "Helvetica", "Arial", "sans-serif"],
        sans: ["var(--font-body)", "Helvetica", "Arial", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["52px", { lineHeight: "56px", fontWeight: "800", letterSpacing: "-0.035em" }],
        "display-lg-mobile": [
          "34px",
          { lineHeight: "40px", fontWeight: "800", letterSpacing: "-0.03em" },
        ],
        "headline-md": ["28px", { lineHeight: "34px", fontWeight: "700", letterSpacing: "-0.02em" }],
        "headline-sm": ["20px", { lineHeight: "28px", fontWeight: "700", letterSpacing: "-0.01em" }],
        "body-lg": ["17px", { lineHeight: "26px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "22px", fontWeight: "400" }],
        "label-md": ["14px", { lineHeight: "20px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", fontWeight: "500" }],
      },
      borderRadius: {
        sm: "0.5rem",
        DEFAULT: "0.75rem",
        md: "1rem",
        lg: "1.25rem",
        xl: "1.75rem",
        full: "9999px",
      },
      spacing: {
        unit: "8px",
        "margin-mobile": "16px",
        "margin-desktop": "40px",
        gutter: "20px",
        "section-gap": "56px",
      },
      maxWidth: {
        content: "1280px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(17, 19, 23, 0.04), 0 4px 16px rgba(17, 19, 23, 0.06)",
        "soft-lg": "0 12px 32px rgba(17, 19, 23, 0.12)",
        inset: "inset 0 0 0 1px rgba(17, 19, 23, 0.06)",
        bar: "0 -4px 24px rgba(17, 19, 23, 0.08)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "70%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 400ms ease-out",
        "pop-in": "pop-in 250ms ease-out",
        "slide-up": "slide-up 300ms ease-out",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")({ strategy: "class" })],
};

export default config;
