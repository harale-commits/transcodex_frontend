/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        background: 'var(--background)',
        sidebar: 'var(--sidebar)',
        surface: 'var(--surface)',
        'surface-elevated': 'var(--surface-elevated)',
        border: 'var(--border)',
        input: 'var(--border)',
        ring: 'var(--primary)',
        foreground: 'var(--foreground)',
        'muted-foreground': 'var(--muted-foreground)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: '#fafafa',
        },
        secondary: {
          DEFAULT: 'var(--surface-elevated)',
          foreground: 'var(--foreground)',
        },
        muted: {
          DEFAULT: 'var(--surface-elevated)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--surface-elevated)',
          foreground: 'var(--foreground)',
        },
        card: {
          DEFAULT: 'var(--surface)',
          foreground: 'var(--foreground)',
        },
        popover: {
          DEFAULT: 'var(--surface-elevated)',
          foreground: 'var(--foreground)',
        },
        success: 'var(--success)',
        warning: 'var(--warning)',
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: '#fafafa',
        },
      },
      borderRadius: {
        lg: '10px',
        md: '8px',
        sm: '6px',
      },
    },
  },
  plugins: [],
};
