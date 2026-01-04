export const colors = {
  background: {
    primary: '#0D1117',
    secondary: '#161B22',
    tertiary: '#21262D',
  },

  foreground: {
    primary: '#C9D1D9',
    secondary: '#8B949E',
    tertiary: '#484F58',
  },

  neon: {
    green: '#4ADE80',
    red: '#F87171',
    blue: '#60A5FA',
    yellow: '#C9982C',
    purple: '#C084FC',
  },

  semantic: {
    success: '#22C55E',
    warning: '#A16207',
    info: '#0284C7',
    destructive: '#EF4444',
  },

  border: '#30363D',
  input: '#30363D',

  code: {
    background: '#0D1117',
    text: '#E6EDF3',
  },

  overlay: 'rgba(13, 17, 23, 0.7)',
  glass: 'rgba(22, 27, 34, 0.7)',
} as const

export type Colors = typeof colors
