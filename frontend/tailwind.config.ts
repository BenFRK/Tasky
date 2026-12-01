import type { Config } from 'tailwindcss'

/**
 * Tokens de design : uniquement les couleurs qui portent un sens (statut, priorité).
 * Le reste utilise la palette Tailwind par défaut.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        status: {
          todo: '#64748b',
          'in-progress': '#2563eb',
          done: '#16a34a',
        },
        priority: {
          low: '#0f766e',
          medium: '#b45309',
          high: '#b91c1c',
        },
      },
    },
  },
  plugins: [],
}

export default config
