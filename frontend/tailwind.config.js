/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Watermelon UI · Agricultural premium palette ─────────────────
        // Primary — Deep Forest Green
        forest: {
          50: '#f3f7f4',
          100: '#e3ede6',
          200: '#c4dbc9',
          300: '#99c0a4',
          400: '#6aa07c',
          500: '#48835f',
          600: '#35684b',
          700: '#2b543d',
          800: '#234432',
          900: '#1a3325',
          950: '#0f2016',
        },
        // Secondary — Olive / Leaf Green
        leaf: {
          50: '#f7f8f1',
          100: '#ecf0dd',
          200: '#d8e0bd',
          300: '#bcc894',
          400: '#9fb06c',
          500: '#82954d',
          600: '#66773c',
          700: '#505d32',
          800: '#434c2d',
          900: '#3a4129',
          950: '#1e2314',
        },
        // Background — Warm Cream / Soft Beige
        cream: {
          50: '#fdfbf5',
          100: '#faf5ea',
          200: '#f3ebd8',
          300: '#e9dec4',
          400: '#dcc9a2',
          500: '#cdb281',
          600: '#bd9867',
          700: '#a37c55',
          800: '#866547',
          900: '#6e543b',
          950: '#3f2e20',
        },
        // Accent — Golden Yellow / Warm Orange
        gold: {
          50: '#fdf8ec',
          100: '#f9edcd',
          200: '#f2d99b',
          300: '#eabf62',
          400: '#e4a638',
          500: '#da8d22',
          600: '#c26e1a',
          700: '#a15219',
          800: '#83421b',
          900: '#6c371a',
          950: '#401c0c',
        },
        // Text — Dark Charcoal (warm)
        charcoal: {
          50: '#f7f6f3',
          100: '#efede7',
          200: '#ded9cd',
          300: '#c4bcab',
          400: '#a79b85',
          500: '#8d8069',
          600: '#746a56',
          700: '#5b5244',
          800: '#413a30',
          900: '#2c2721',
          950: '#1d1a15',
        },
        // Semantic
        success: {
          50: '#f1f7ee',
          100: '#deecd8',
          400: '#6aa07c',
          500: '#4a8552',
          600: '#3a6c42',
          700: '#305736',
        },
        warning: {
          50: '#fbf3e4',
          100: '#f5e3c2',
          400: '#d9a43c',
          500: '#c78a24',
          600: '#a86f1a',
          700: '#875816',
          800: '#6a450f',
        },
        critical: {
          50: '#fbf0ed',
          100: '#f5dbd3',
          200: '#f0c7b8',
          500: '#bb4a2f',
          600: '#a03c25',
          700: '#84311e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      fontSize: {
        // Large-type hierarchy for the Watermelon design system
        'hero': ['4.5rem', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        'mega': ['3.5rem', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'section': ['2.5rem', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        'dashboard': ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'metric': ['2.125rem', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(44, 39, 33, 0.05), 0 6px 20px -6px rgba(44, 39, 33, 0.08)',
        lift: '0 2px 4px rgba(44, 39, 33, 0.06), 0 14px 34px -10px rgba(44, 39, 33, 0.16)',
        pop: '0 18px 44px -14px rgba(26, 51, 37, 0.32)',
      },
      animation: {
        'fade-in': 'fadeIn 0.45s ease-out both',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scaleIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.97)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
