const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Add support for TypeScript path aliases
config.resolver.sourceExts.push('mjs', 'cjs');
config.resolver.assetExts.push('db', 'sqlite', 'sql');

// Configure module resolution for path aliases
config.resolver.extraNodeModules = {
  '@': path.resolve(__dirname, 'src'),
  '@/components': path.resolve(__dirname, 'src/components'),
  '@/components/ui': path.resolve(__dirname, 'src/components/ui'),
  '@/components/calendar': path.resolve(__dirname, 'src/components/calendar'),
  '@/components/providers': path.resolve(__dirname, 'src/components/providers'),
  '@/stores': path.resolve(__dirname, 'src/stores'),
  '@/services': path.resolve(__dirname, 'src/services'),
  '@/utils': path.resolve(__dirname, 'src/utils'),
  '@/types': path.resolve(__dirname, 'src/types'),
  '@/constants': path.resolve(__dirname, 'src/constants'),
  '@/hooks': path.resolve(__dirname, 'src/hooks'),
};

// Enable package exports
config.resolver.unstable_enablePackageExports = true;

// Custom transformer for NativeWind
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};

// Add SVG support
config.resolver.assetExts = config.resolver.assetExts.filter((ext: string) => ext !== 'svg');
config.resolver.sourceExts.push('svg');

// Watch additional directories for changes
config.watchFolders = [
  path.resolve(__dirname, 'src'),
  path.resolve(__dirname, 'assets'),
];

// Max workers for faster builds
config.maxWorkers = 4;

module.exports = config;