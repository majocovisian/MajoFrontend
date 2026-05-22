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
    },
  },
  plugins: [],
};
