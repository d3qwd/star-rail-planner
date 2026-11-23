/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Star Rail Path Colors
        destruction: '#FF3366',
        preservation: '#FFCC00',
        hunt: '#00CC99',
        erudition: '#9966FF',
        harmony: '#FF9933',
        nihility: '#CC33FF',
        abundance: '#00FFCC',

        // Semantic colors mapped to path colors
        primary: '#00D4FF',
        secondary: '#9966FF',
        success: '#00CC99',
        warning: '#FFCC00',
        error: '#FF3366',
        info: '#00D4FF',

        // Dark theme base colors
        background: '#0A0E17',
        surface: '#121826',
        'surface-elevated': '#1A2234',
        border: '#2A3448',
        'border-light': '#3A4458',

        // Text colors
        'text-primary': '#F0F4FA',
        'text-secondary': '#B0B8C8',
        'text-muted': '#707888',
        'text-inverse': '#0A0E17',

        // Component specific
        'card-bg': 'rgba(18, 24, 38, 0.8)',
        'card-border': 'rgba(42, 52, 72, 0.5)',
        'input-bg': 'rgba(10, 14, 23, 0.8)',
        'input-border': 'rgba(42, 52, 72, 0.5)',
        'input-focus': '#00D4FF',
        'overlay-bg': 'rgba(10, 14, 23, 0.9)',
        'backdrop-blur': 'rgba(10, 14, 23, 0.7)',
      },
      fontFamily: {
        title: ['HarmonyOS_Sans_SC_Bold', 'sans-serif'],
        ui: ['HarmonyOS_Sans_SC_Medium', 'sans-serif'],
        body: ['HarmonyOS_Sans_SC_Regular', 'sans-serif'],
        mono: ['JetBrains_Mono', 'monospace'],
      },
      fontSize: {
        'display-xl': ['48px', { lineHeight: '56px', fontWeight: '700' }],
        'display-lg': ['36px', { lineHeight: '44px', fontWeight: '700' }],
        'display-md': ['28px', { lineHeight: '36px', fontWeight: '700' }],
        'display-sm': ['22px', { lineHeight: '30px', fontWeight: '700' }],
        'heading-xl': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'heading-lg': ['18px', { lineHeight: '26px', fontWeight: '600' }],
        'heading-md': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'heading-sm': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
        'body-xs': ['12px', { lineHeight: '18px', fontWeight: '400' }],
        'caption': ['11px', { lineHeight: '16px', fontWeight: '400' }],
      },
      spacing: {
        '0': '0px',
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
      },
      borderRadius: {
        'none': '0px',
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
        'xl': '20px',
        '2xl': '24px',
        'full': '9999px',
      },
      boxShadow: {
        'glow-sm': '0 0 8px rgba(0, 212, 255, 0.3)',
        'glow-md': '0 0 16px rgba(0, 212, 255, 0.4)',
        'glow-lg': '0 0 32px rgba(0, 212, 255, 0.5)',
        'glow-path': '0 0 24px var(--path-color)',
        'elevation-1': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'elevation-2': '0 4px 16px rgba(0, 0, 0, 0.4)',
        'elevation-3': '0 8px 32px rgba(0, 0, 0, 0.5)',
        'inner-glow': 'inset 0 0 16px rgba(0, 212, 255, 0.1)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'pulse-fast': 'pulse 1s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'fade-out': 'fadeOut 0.3s ease-in',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'scale-out': 'scaleOut 0.2s ease-in',
        'warp': 'warp 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        scaleOut: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.9)', opacity: '0' },
        },
        warp: {
          '0%, 100%': { transform: 'rotate(0deg) scale(1)' },
          '25%': { transform: 'rotate(90deg) scale(1.1)' },
          '50%': { transform: 'rotate(180deg) scale(1)' },
          '75%': { transform: 'rotate(270deg) scale(1.1)' },
        },
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '250ms',
        'slow': '350ms',
      },
      transitionTimingFunction: {
        'ease-out-expo': 'cubic-bezier(0.19, 1, 0.22, 1)',
        'ease-in-out-expo': 'cubic-bezier(0.445, 0.05, 0.55, 0.95)',
      },
      zIndex: {
        'base': '0',
        'dropdown': '100',
        'sticky': '200',
        'fixed': '300',
        'modal-backdrop': '400',
        'modal': '500',
        'popover': '600',
        'tooltip': '700',
        'toast': '800',
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  },
};