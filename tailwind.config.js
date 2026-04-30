/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Deep-blue logistics palette (Tailwind blue family).
        // 800 = #1e40af, 900 = #1e3a8a (the requested primary deep blue)
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Accent colours — used sparingly per UX guidelines
        alert:   { 500: '#ea580c', 600: '#c2410c' },  // orange — attention
        danger:  { 500: '#dc2626', 600: '#b91c1c' },  // red — errors / delays / returns
        success: { 500: '#059669', 600: '#047857' },  // green — only for completed / on-time
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card':       '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 4px 12px rgba(15, 23, 42, 0.08), 0 2px 4px rgba(15, 23, 42, 0.04)',
        'pop':        '0 12px 24px -8px rgba(15, 23, 42, 0.18)',
      },
    },
  },
  plugins: [],
}
