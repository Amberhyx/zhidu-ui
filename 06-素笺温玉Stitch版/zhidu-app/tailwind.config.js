/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F2EA',
        card: '#FDFBF7',
        pebble: '#EBE5D9',
        hairline: '#D6CEC0',
        ink: '#1F1D1A',
        stone: '#4F4A43',
        jade: '#1B5E4A',
        'jade-press': '#103D2F',
        'jade-tint': '#E1ECE7',
        cinnabar: '#A63426',
        'cinnabar-tint': '#F6E6E3',
        'hc-canvas': '#FFFFFF',
        'hc-surface': '#F7F5F0',
        'hc-pebble': '#EBE7DF',
        'hc-ink': '#111111',
        'hc-stone': '#2E2B26',
        'hc-jade': '#0F4636',
        'hc-jade-tint': '#E6F2EE',
        'hc-cinnabar': '#8E1F14',
        'hc-cinnabar-tint': '#FBEAE7',
      },
      fontFamily: {
        sans: [
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        tactile: '0 3px 0 #103D2F',
        'tactile-hc': '0 3px 0 #07291F',
        'tactile-cinnabar': '0 3px 0 #701E14',
      },
    },
  },
  plugins: [],
};
