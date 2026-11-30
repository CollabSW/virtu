const { defineConfig, globalIgnores } = require('eslint/config');
const globals = require('globals');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  prettierRecommended,
  {
    files: ['**/*.test.{js,jsx}', 'jest.setup.js', 'test/**/*.{js,jsx}'],
    languageOptions: { globals: globals.jest },
  },
  { files: ['jest.*.js', 'scripts/**/*.js'], languageOptions: { globals: globals.node } },
  globalIgnores([
    'local/**',
    '.atl/**',
    'coverage/**',
    'node_modules/*',
    '.expo/*',
    'dist/*',
    'web-build/*',
    'android/*',
    'ios/*',
  ]),
]);
