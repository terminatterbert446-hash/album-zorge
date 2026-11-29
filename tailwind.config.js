/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1A2332",
        paper: "#F4F1EA",
        card: "#FFFcf7",
        line: "#E3DDD2",
        emerald: {
          DEFAULT: "#0E6B56",
          deep: "#0A4A3C",
          soft: "#E5F3EE",
        },
      },
      fontFamily: {
        sans: ["Manrope", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 50px rgba(26, 35, 50, 0.08)",
      },
    },
  },
  plugins: [],
};
