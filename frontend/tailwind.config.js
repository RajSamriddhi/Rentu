/** @type {import('tailwindcss').Config} */
// Rentu "pastel neo-brutalist" theme — cream canvas, ink outlines, hard offset shadows,
// pastel accents, Bricolage Grotesque display + DM Sans body.
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#D0145F',
          hover: '#B0124F',
          soft: 'var(--color-brand-soft)',
          light: '#FFC8DD',
          dark: '#9D174D',
        },
        canvas: 'var(--color-canvas)',
        surface: 'var(--color-surface)',
        divider: 'var(--color-divider)',
        ink: {
          DEFAULT: 'var(--color-ink)',
          secondary: 'var(--color-ink-secondary)',
          muted: 'var(--color-ink-muted)',
        },
        pastel: {
          pink: '#FFC8DD',
          rose: '#FF8FB8',
          lilac: '#CDB4FF',
          mint: '#B8F2D0',
          butter: '#FFE58A',
          sky: '#A8D8FF',
          peach: '#FFCBA4',
          cream: '#FFF8EF',
          ink: '#1A1A1A',
        },
        category: {
          tools: '#FFE58A',
          tech: '#A8D8FF',
          outdoor: '#B8F2D0',
          home: '#FFCBA4',
          fits: '#FFC8DD',
          books: '#CDB4FF',
          sports: '#FFE58A',
          other: '#B8F2D0',
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'xs': '1px 1px 0 0 var(--shadow-ink)',
        'sm': '2px 2px 0 0 var(--shadow-ink)',
        DEFAULT: '3px 3px 0 0 var(--shadow-ink)',
        'md': '4px 4px 0 0 var(--shadow-ink)',
        'lg': '6px 6px 0 0 var(--shadow-ink)',
        'xl': '8px 8px 0 0 var(--shadow-ink)',
        '2xl': '10px 10px 0 0 var(--shadow-ink)',
        'card': '4px 4px 0 0 var(--shadow-ink)',
        'card-hover': '7px 7px 0 0 var(--shadow-ink)',
        'pink': '4px 4px 0 0 var(--shadow-ink)',
        'brutal': '4px 4px 0 0 var(--shadow-ink)',
        'brutal-lg': '8px 8px 0 0 var(--shadow-ink)',
      },
      borderRadius: {
        '2xl': '1.125rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
        'blob': '2rem 2rem 2rem 5rem',
        'blob-r': '2rem 5rem 2rem 2rem',
      }
    },
  },
  plugins: [],
}
