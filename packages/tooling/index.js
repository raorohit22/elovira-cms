/**
 * @elovira/tooling — shared tooling presets.
 *
 * `prettier` re-exports the single shared Prettier preset so consumers can do:
 *   module.exports = { ...require('@elovira/tooling').prettier }
 *
 * ESLint is intentionally NOT unified here in Phase 1: the API app uses a
 * legacy .eslintrc.js config and the Web app uses a flat eslint.config.js on
 * a different major ESLint version. Unifying them is a follow-up task with its
 * own risk profile; documented in docs/engineering/dependency-conflict-report.
 */
module.exports = {
  prettier: require('./prettier.js'),
};
