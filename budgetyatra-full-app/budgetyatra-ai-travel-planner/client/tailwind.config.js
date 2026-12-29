/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: '#F97316',
        'saffron-dark': '#EA6A0A',
        'saffron-light': '#FFF7ED',
        'saffron-pale': '#FEF3C7',
        teal: {
          DEFAULT: '#0F766E',
          light: '#CCFBF1',
          pale: '#F0FDFA',
        },
        dark: '#1C1917',
        dark2: '#292524',
        mid: '#57534E',
        muted: '#78716C',
        faint: '#A8A29E',
        bg: '#FAFAF7',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
