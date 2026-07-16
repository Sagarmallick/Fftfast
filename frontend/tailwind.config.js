/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/features/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Georgia", "serif"],
        sans: ["System", "sans-serif"],
      },
      colors: {
        background: "#050505",       /* Pitch Black */
        foreground: "#fafafa",       /* Bright text */
        card: "#0f0f12",             /* Deep Coal Card */
        "card-foreground": "#fafafa",
        primary: {
          DEFAULT: "#00e676",        /* Neon Mint Green */
          foreground: "#000000",
        },
        secondary: {
          DEFAULT: "#1e1e24",        /* Accent divider grey */
          foreground: "#fafafa",
        },
        accent: {
          DEFAULT: "#ffb300",        /* Metallic Gold */
          foreground: "#000000",
        },
        muted: {
          DEFAULT: "#1e1e24",
          foreground: "#8a8a93",
        },
        border: "#202025",           /* Thin high-contrast border line */
        input: "#0a0a0c",            /* Deep black input blocks */
        ring: "#00e676",
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#fafafa",
        },
        // CRED Premium Design Tokens
        cred: {
          black: "#09090b",
          dark: "#000000",
          slate: "#121214",
          gray: "#18181b",
          lime: "#00FF66",
          violet: "#7C3AED",
          platinum: "#E4E4E7",
          coral: "#FF4D4D",
          glassBorder: "rgba(255, 255, 255, 0.08)",
          glassBorderBright: "rgba(255, 255, 255, 0.15)",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
