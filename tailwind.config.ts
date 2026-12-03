import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0B1F4A", 800: "#0A2540", 700: "#122E5C", 600: "#1B3A6B", 100: "#E4EAF6", 50: "#F0F4FB" },
        brand: { green: "#16A34A", red: "#DC2626", orange: "#EA580C" }
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] }
    }
  },
  plugins: []
};
export default config;
