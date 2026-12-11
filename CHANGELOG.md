# Changelog

All notable changes to this project are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## [1.0.1] — 2026-12-11

No runtime changes: `dist` output for `index.js`/`index.cjs` is byte-identical
to 1.0.0 apart from formatting. This release refreshes documentation and dev
tooling only.

### Changed

- Tooling: Vitest 5, tsup 9, TypeScript 6; the build target is pinned to Node 18
  so the published output keeps matching the declared `engines` floor
- Prettier + Husky + lint-staged added; the repository is now formatted on commit
- README documents the contributing toolchain requirements

## [1.0.0] — 2026-06-02

- Initial release: `validateRC`, `validateNIF`, `validateNIS`, `validateNIN`,
  `validatePhone` (mobile/landline), `validateIBAN`, plus formatting helpers.
