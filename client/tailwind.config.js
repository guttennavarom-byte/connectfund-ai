/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],

  theme: {
    extend: {
      colors: {
        cf: {
          orange: "#f97316",
          black: "#111111",
          cream: "#f6efe4",
          darkOrange: "#ea580c"
        }
      },

      boxShadow: {
        glow: "0 0 50px rgba(249, 115, 22, 0.18)"
      },

      animation: {
        float: "float 5s ease-in-out infinite",
        pulseSlow: "pulse 3s ease-in-out infinite"
      },

      keyframes: {
        float: {
          "0%, 100%": {
            transform: "translateY(0)"
          },
          "50%": {
            transform: "translateY(-12px)"
          }
        }
      }
    }
  },

  plugins: []
};