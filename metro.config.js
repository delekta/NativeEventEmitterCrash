const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Stock RN 0.81 uses experimentalImportSupport: false (Babel _interopRequireWildcard).
 * That path does NOT reproduce the bug.
 *
 * Set REPRO_METRO_IMPORT_ALL=1 when starting Metro to enable Metro's ESM transform
 * so `import * as ReactNative from 'react-native'` becomes metroImportAll — the
 * failing path (also used by some Expo / custom Metro setups).
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const enableMetroImportAll = process.env.REPRO_METRO_IMPORT_ALL === '1';

const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: enableMetroImportAll,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
