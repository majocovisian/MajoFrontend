/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#0b0f19",
          card: "#1a2333",
          text: {
            primary: "#ffffff",
            secondary: "#e2e8f0",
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
