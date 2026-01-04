module.exports = function (api) {
  api.cache(true)

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Module resolver untuk path aliases
      [
        'module-resolver',
        {
          root: ['./src'],
          extensions: [
            '.ios.ts',
            '.android.ts',
            '.ts',
            '.ios.tsx',
            '.android.tsx',
            '.tsx',
            '.jsx',
            '.js',
            '.json',
          ],
          alias: {
            '@': './src',
            '@/components': './src/components',
            '@/features': './src/features',
            '@/core': './src/core',
            '@/types': './src/types',
            '@/utils': './src/utils',
            '@/constants': './src/constants',
            '@/store': './src/store',
            '@/assets': './assets',
          },
        },
      ],
      // React Native Reanimated plugin - HARUS DI AKHIR
      'react-native-reanimated/plugin',
    ],
  }
}
