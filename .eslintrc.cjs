/* eslint-env node */
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: ['eslint:recommended', 'prettier'],
  ignorePatterns: ['dist', 'dist-electron', 'node_modules', 'release'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' }
};
