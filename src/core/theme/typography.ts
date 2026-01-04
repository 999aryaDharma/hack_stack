export const typography = {
  fontFamily: {
    display: 'Orbitron_700Bold',
    displayBlack: 'Orbitron_900Black',
    sans: 'Inter_400Regular',
    sansMedium: 'Inter_500Medium',
    sansSemiBold: 'Inter_600SemiBold',
    sansBold: 'Inter_700Bold',
    code: 'JetBrainsMono_400Regular',
    codeMedium: 'JetBrainsMono_500Medium',
    codeBold: 'JetBrainsMono_700Bold',
  },

  fontSize: {
    '2xs': 8,
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },

  lineHeight: {
    tight: 1.1,
    snug: 1.25,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },

  letterSpacing: {
    tighter: -0.8,
    tight: -0.4,
    normal: 0,
    wide: 0.4,
    wider: 0.8,
    widest: 1.6,
  },
} as const

export type Typography = typeof typography
