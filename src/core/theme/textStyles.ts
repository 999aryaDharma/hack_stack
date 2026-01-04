import { StyleSheet } from 'react-native'
import { colors } from './colors'
import { typography } from './typography'

export const textStyles = StyleSheet.create({
  displayHero: {
    fontFamily: typography.fontFamily.displayBlack,
    fontSize: typography.fontSize['4xl'],
    color: colors.foreground.primary,
    letterSpacing: typography.letterSpacing.tight,
  },
  displayTitle: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize['2xl'],
    color: colors.foreground.primary,
    letterSpacing: typography.letterSpacing.tight,
  },
  displaySubtitle: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.lg,
    color: colors.foreground.primary,
  },
  displayLabel: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
    letterSpacing: typography.letterSpacing.wider,
    textTransform: 'uppercase',
  },

  bodyLarge: {
    fontFamily: typography.fontFamily.sansMedium,
    fontSize: typography.fontSize.md,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  bodyBase: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.base,
    color: colors.foreground.primary,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  bodySmall: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: colors.foreground.secondary,
    lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
  },
  caption: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xs,
    color: colors.foreground.tertiary,
  },

  codeBlock: {
    fontFamily: typography.fontFamily.code,
    fontSize: typography.fontSize.sm,
    color: colors.code.text,
    lineHeight: typography.fontSize.sm * typography.lineHeight.relaxed,
  },
  codeInline: {
    fontFamily: typography.fontFamily.codeMedium,
    fontSize: typography.fontSize.xs,
    color: colors.neon.blue,
  },
})
