import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  // Na telefonie podświetlenie zostawałoby po dotknięciu na odpowiedzi w następnym zadaniu.
  future: { hoverOnlyWhenSupported: true },
  plugins: [],
};
export default config;
