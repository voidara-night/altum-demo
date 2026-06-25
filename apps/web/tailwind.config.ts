import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef5ff",
          100: "#d9e8ff",
          500: "#1f5fd8",
          600: "#1a4fb8",
          700: "#163f93",
          900: "#10275a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
