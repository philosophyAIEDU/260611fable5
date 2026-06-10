import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1A1A2E",
        accent: "#FFB703",
        secondary: "#E8F4FD",
        surface: "#F8F9FA",
        success: "#06D6A0",
        warning: "#FF6B35",
      },
      fontFamily: {
        display: [
          "Pretendard Variable",
          "Pretendard",
          "Noto Sans KR",
          "sans-serif",
        ],
        body: ["Noto Sans KR", "Pretendard", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(26, 26, 46, 0.08)",
        lift: "0 8px 24px rgba(26, 26, 46, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
