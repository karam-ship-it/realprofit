import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10151F",
        "ink-light": "#5B6472",
        paper: "#F5F2EA",
        "paper-white": "#FBFAF6",
        profit: "#3FA34D",
        "profit-dark": "#2C7A38",
        loss: "#D64545",
        accent: "#E3A73B",
        "accent-dark": "#B9832A",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
export default config;
