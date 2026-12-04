module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // Zod v4 ships `export * as ns from`, which the RN preset does not transform.
    '@babel/plugin-transform-export-namespace-from',
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
