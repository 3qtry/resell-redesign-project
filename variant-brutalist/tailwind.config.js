/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
          text: 'rgb(var(--accent-text-rgb) / <alpha-value>)',
          row: 'rgb(var(--accent-row-rgb) / <alpha-value>)',
        },
        surface: {
          inset: 'rgb(var(--surface-inset-rgb) / <alpha-value>)',
          void: 'rgb(var(--surface-void-rgb) / <alpha-value>)',
          base: 'rgb(var(--surface-base-rgb) / <alpha-value>)',
          subtle: 'rgb(var(--surface-subtle-rgb) / <alpha-value>)',
          cell: 'rgb(var(--surface-cell-rgb) / <alpha-value>)',
          hover: 'rgb(var(--surface-hover-rgb) / <alpha-value>)',
          solid: 'rgb(var(--surface-solid-rgb) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'var(--line-color)',
          strong: 'var(--line-strong-color)',
        },
      },
    },
  },
  plugins: [],
};
