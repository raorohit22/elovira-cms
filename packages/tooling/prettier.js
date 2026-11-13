/**
 * @elovira/tooling — shared Prettier preset.
 *
 * Single source of truth for formatting across the monorepo. Each workspace
 * package's `.prettierrc` extends this file so a format rule change is made
 * once, not per app.
 */
module.exports = {
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: true,
  quoteProps: 'as-needed',
  jsxSingleQuote: false,
  trailingComma: 'all',
  bracketSpacing: true,
  arrowParens: 'always',
  endOfLine: 'lf',
};
