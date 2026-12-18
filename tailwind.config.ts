import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Pure clean white canvas for full page background
        canvas: "#FFFFFF", // Crisp luxury white
        "canvas-dark": "#F9F9F9", // Soft light background
        surface: "#FFFFFF", // Crisp white for cards and sheets

        // Dark tones extracted directly from the OZELIS logo leaves and text
        ink: "#112218", // Deepest obsidian emerald black
        moss: {
          DEFAULT: "#162B1F", // Deep regal forest emerald
          light: "#223E2E",
          dark: "#0E1C14",
        },
        brand: {
          DEFAULT: "#162B1F",
          dark: "#0E1C14",
          light: "#EAEFEA",
        },

        // Gilded metallic gold from the OZELIS letter 'O' and leaf veins
        gold: {
          DEFAULT: "#C59A45", // Metallic warm antique gold
          hover: "#B38734",
          dark: "#997125",
          light: "#EAD7B2",
          surface: "#FBF6EE",
          border: "#DFC594",
        },
        bronze: {
          DEFAULT: "#A87A3E", // Rich warm bronze
          hover: "#926830",
          dark: "#7A5420",
          light: "#E3C8A0",
          surface: "#FAF4EC",
          border: "#D1B388",
        },
        beige: {
          50: "#FAF8F5", // Pristine off-white luxury canvas
          100: "#F5EFEB", // Warm light beige
          200: "#EFE5D8", // Champagne sand
          300: "#E3D3BE",
        },

        line: "#EAE0D5", // Subtle warm champagne sand border
        muted: "#667266", // Herbal sage gray for secondary text
        mist: "#EAEFEA", // Soft herbal tone
        blush: "#F5E9DF", // Soft skin cream
        sand: "#F0E4D7", // Warm sand
        sale: "#B83A4B", // Organic crimson red for discount badges
      },
      fontFamily: {
        heading: [
          "var(--font-manrope)",
          "'Axiforma Regular'",
          "'Axiforma'",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
        sans: [
          "var(--font-manrope)",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
        serif: [
          "var(--font-cormorant)",
          "Georgia",
          "serif",
        ],
      },
      borderRadius: {
        card: "20px",
        "3xl": "24px",
      },
      boxShadow: {
        soft: "0 2px 14px -2px rgba(17, 34, 24, 0.05), 0 1px 3px 0 rgba(17, 34, 24, 0.03)",
        card: "0 8px 24px -4px rgba(17, 34, 24, 0.08)",
        gold: "0 4px 20px -2px rgba(197, 154, 69, 0.35)",
        dark: "0 10px 30px -5px rgba(14, 28, 20, 0.4)",
      },
      screens: {
        xs: "360px",
        sm: "430px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
      },
      aspectRatio: {
        "mobile-banner": "4 / 5",
        "desktop-banner": "21 / 9",
        "product-card": "4 / 5",
        "product-featured": "16 / 11",
        "reel": "9 / 16",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-slow": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.15" },
          "50%": { transform: "scale(1.12)", opacity: "0.3" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "pulse-slow": "pulse-slow 5s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        shimmer: "shimmer 2.5s ease-in-out infinite",
        marquee: "marquee 22s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
