/** @type {import('tailwindcss').Config} */
module.exports = {
  // Configuración para forzar modo oscuro por clase (.dark) en la etiqueta <html>
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta fija premium y de alto contraste para modo oscuro
        dark: {
          bg: "#0b0f19",       // Fondo general ultra-oscuro / azul-negro premium
          card: "#1a2333",     // Fondo de componentes/cards (azul grisáceo oscuro que contrasta)
          text: {
            primary: "#ffffff",   // Texto principal puro
            secondary: "#e2e8f0", // Texto secundario gris muy claro
          }
        }
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-150%)" },
          "100%": { transform: "translateX(150%)" },
        },
        "confetti-burst": {
          "0%": {
            transform: "translate(-50%, -50%) scale(1) rotate(0deg)",
            opacity: "1",
          },
          "100%": {
            transform:
              "translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0.25) rotate(var(--rot))",
            opacity: "0",
          },
        },
      },
      animation: {
        shimmer: "shimmer 2.5s ease-in-out infinite",
        "confetti-burst": "confetti-burst 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};
