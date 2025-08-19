module.exports = {
  content: ["./pages/*.{html,js}", "./index.html", "./js/*.js"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1B365D", // deep-blue-900
          50: "#F0F4F8", // deep-blue-50
          100: "#D9E2EC", // deep-blue-100
          200: "#BCCCDC", // deep-blue-200
          300: "#9FB3C8", // deep-blue-300
          400: "#829AB1", // deep-blue-400
          500: "#627D98", // deep-blue-500
          600: "#486581", // deep-blue-600
          700: "#334E68", // deep-blue-700
          800: "#243B53", // deep-blue-800
          900: "#1B365D", // deep-blue-900
        },
        secondary: {
          DEFAULT: "#2E5984", // blue-700
          50: "#F1F5F9", // blue-50
          100: "#E2E8F0", // blue-100
          200: "#CBD5E1", // blue-200
          300: "#94A3B8", // blue-300
          400: "#64748B", // blue-400
          500: "#475569", // blue-500
          600: "#334155", // blue-600
          700: "#2E5984", // blue-700
          800: "#1E293B", // blue-800
          900: "#0F172A", // blue-900
        },
        accent: {
          DEFAULT: "#DAA520", // gold-500
          50: "#FFFBEB", // gold-50
          100: "#FEF3C7", // gold-100
          200: "#FDE68A", // gold-200
          300: "#FCD34D", // gold-300
          400: "#FBBF24", // gold-400
          500: "#DAA520", // gold-500
          600: "#D97706", // gold-600
          700: "#B45309", // gold-700
          800: "#92400E", // gold-800
          900: "#78350F", // gold-900
        },
        background: "#FAFBFC", // gray-50
        surface: "#F5F7FA", // gray-100
        text: {
          primary: "#1A202C", // gray-900
          secondary: "#4A5568", // gray-600
        },
        success: {
          DEFAULT: "#38A169", // green-600
          50: "#F0FFF4", // green-50
          100: "#C6F6D5", // green-100
          500: "#48BB78", // green-500
          600: "#38A169", // green-600
        },
        warning: {
          DEFAULT: "#D69E2E", // yellow-600
          50: "#FFFBEB", // yellow-50
          100: "#FEF3C7", // yellow-100
          500: "#ECC94B", // yellow-500
          600: "#D69E2E", // yellow-600
        },
        error: {
          DEFAULT: "#E53E3E", // red-600
          50: "#FED7D7", // red-50
          100: "#FEB2B2", // red-100
          500: "#F56565", // red-500
          600: "#E53E3E", // red-600
        },
      },
      fontFamily: {
        amiri: ['Amiri', 'serif'], // Headlines
        noto: ['Noto Sans Arabic', 'sans-serif'], // Body text
        cairo: ['Cairo', 'sans-serif'], // CTAs
        tajawal: ['Tajawal', 'sans-serif'], // Accents and data
        sans: ['Noto Sans Arabic', 'sans-serif'],
        serif: ['Amiri', 'serif'],
      },
      fontSize: {
        'hero': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display': ['2.5rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'heading': ['2rem', { lineHeight: '1.3' }],
        'subheading': ['1.5rem', { lineHeight: '1.4' }],
        'body': ['1rem', { lineHeight: '1.6' }],
        'caption': ['0.875rem', { lineHeight: '1.5' }],
        'small': ['0.75rem', { lineHeight: '1.4' }],
      },
      boxShadow: {
        'soft': '0 4px 12px rgba(27, 54, 93, 0.1)',
        'elevated': '0 8px 24px rgba(27, 54, 93, 0.15)',
        'modal': '0 16px 48px rgba(27, 54, 93, 0.2)',
        'focus': '0 0 0 3px rgba(27, 54, 93, 0.1)',
      },
      borderRadius: {
        'card': '12px',
        'button': '8px',
        'input': '8px',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      animation: {
        'settlement-reveal': 'settlementReveal 400ms ease-out forwards',
        'smooth-transition': 'all 300ms ease-out',
        'quick-transition': 'all 200ms ease-out',
      },
      keyframes: {
        settlementReveal: {
          '0%': {
            opacity: '0',
            transform: 'translateY(20px) scale(0.95)',
          },
          '50%': {
            opacity: '0.7',
            transform: 'translateY(-5px) scale(1.02)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
          },
        },
      },
      backdropBlur: {
        'xs': '2px',
      },
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
        '400': '400ms',
      },
      transitionTimingFunction: {
        'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.text-gradient-primary': {
          background: 'linear-gradient(135deg, #1B365D 0%, #2E5984 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip': 'text',
        },
        '.text-gradient-accent': {
          background: 'linear-gradient(135deg, #DAA520 0%, #D97706 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip': 'text',
        },
        '.card-elevated': {
          'background-color': '#F5F7FA',
          'border-radius': '12px',
          'box-shadow': '0 4px 12px rgba(27, 54, 93, 0.1)',
        },
        '.btn-primary': {
          'background-color': '#1B365D',
          'color': 'white',
          'padding': '12px 24px',
          'border-radius': '8px',
          'font-family': 'Cairo, sans-serif',
          'font-weight': '600',
          'transition': 'all 200ms ease-out',
          '&:hover': {
            'background-color': '#243B53',
            'transform': 'translateY(-1px)',
            'box-shadow': '0 4px 12px rgba(27, 54, 93, 0.1)',
          },
        },
        '.btn-accent': {
          'background-color': '#DAA520',
          'color': '#1A202C',
          'padding': '12px 24px',
          'border-radius': '8px',
          'font-family': 'Cairo, sans-serif',
          'font-weight': '600',
          'transition': 'all 200ms ease-out',
          '&:hover': {
            'background-color': '#D97706',
            'transform': 'translateY(-1px)',
            'box-shadow': '0 4px 12px rgba(27, 54, 93, 0.1)',
          },
        },
        '.input-field': {
          'background-color': 'white',
          'border': '1px solid #F5F7FA',
          'border-radius': '8px',
          'padding': '12px 16px',
          'font-family': 'Noto Sans Arabic, sans-serif',
          'transition': 'all 200ms ease-out',
          '&:focus': {
            'outline': 'none',
            'border-color': '#1B365D',
            'box-shadow': '0 0 0 3px rgba(27, 54, 93, 0.1)',
          },
        },
      }
      addUtilities(newUtilities)
    }
  ],
}