import { Stack } from 'expo-router'
import { colors } from '@/core/theme'

export default function GameLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.background.primary,
        },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="loadout" />
      <Stack.Screen name="swipe" />
      <Stack.Screen name="summary" />
    </Stack>
  )
}
