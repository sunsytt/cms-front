const c = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: c('page'),
        surface: c('surface'),
        soft: c('soft'),
        cream: c('cream'),
        custard: c('custard'),
        willow: c('willow'),
        emerald: c('emerald'),
        ink: c('ink'),
        muted: c('muted'),
        line: c('line'),
        deep: c('deep'),
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      boxShadow: {
        soft: '0 1px 2px rgb(20 40 20 / 0.05), 0 12px 32px -16px rgb(30 70 30 / 0.25)',
        shell: '0 30px 80px -30px rgb(30 70 30 / 0.45)',
      },
    },
  },
  plugins: [],
}
