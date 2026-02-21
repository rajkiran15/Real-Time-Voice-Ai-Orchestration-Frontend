/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      'var(--color-bg)',
        surface: 'var(--color-surface)',
        panel:   'var(--color-panel)',
        border:  'var(--color-border)',
        text:    'var(--color-text)',
        subtle:  'var(--color-subtle)',
        muted:   'var(--color-muted)',
        accent:  'var(--color-accent)',
        accent2: 'var(--color-accent2)',
      },
    },
  },
  plugins: [],
}