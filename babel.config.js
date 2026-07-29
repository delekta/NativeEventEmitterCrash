module.exports = {
  presets: [
    [
      'module:@react-native/babel-preset',
      // Required with REPRO_METRO_IMPORT_ALL=1: let Metro own import/export
      // rewriting so namespace imports become _$$_IMPORT_ALL (metroImportAll).
      process.env.REPRO_METRO_IMPORT_ALL === '1'
        ? {disableImportExportTransform: true}
        : {},
    ],
  ],
};
