/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'arctic-powder': '#F1F6F4',
        'forsythia': '#FFC801',
        'nocturnal-expedition': '#114C5A',
        'mystic-mint': '#D9E8E2',
        'deep-saffron': '#FF9932',
        'oceanic-noir': '#172B36',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
}