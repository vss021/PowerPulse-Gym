import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['build/', 'dist/', 'coverage/', 'node_modules/'] },
  js.configs.recommended,
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['server/**', 'tests/server/**', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**', 'tests/client/**'],
    ...react.configs.flat.recommended,
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: globals.browser,
    },
    settings: { react: { version: 'detect' } },
  },
  { files: ['src/**', 'tests/client/**'], ...react.configs.flat['jsx-runtime'] },
  { files: ['src/**', 'tests/client/**'], ...jsxA11y.flatConfigs.recommended },
  { files: ['src/**', 'tests/client/**'], ...reactHooks.configs.flat.recommended },
  { files: ['src/**', 'tests/client/**'], rules: { 'react/prop-types': 'off' } },
];
