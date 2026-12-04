# Contributing to chile-kit

Thanks for helping. Bug reports, data corrections and pull requests are all welcome.

## Before you start

- Search the [issues](https://github.com/gvelasquez760/chile-kit/issues) first; open one before a large change so we can agree on the approach.
- Report security problems privately, as described in [SECURITY.md](SECURITY.md), not in a public issue.
- This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

You need Node 22.12 or newer and [pnpm](https://pnpm.io) (the exact version is pinned in `packageManager`; `corepack enable` picks it up).

```sh
pnpm install
```

The repository is a pnpm workspace:

| Path            | Contents                                      |
| --------------- | --------------------------------------------- |
| `/`             | `@gvelasquez760/chile-kit` (source in `src/`) |
| `mcp/`          | `@gvelasquez760/chile-kit-mcp`                |
| `examples/next` | Next.js example app, built in CI              |
| `site/`         | Documentation site (Vite, GitHub Pages)       |

## Checks

```sh
pnpm check          # Biome, typecheck, knip, dependency-cruiser, tests with 100% coverage
pnpm build          # dist/ (tsup) and .d.ts (tsc)
pnpm check:package  # publint and Are the Types Wrong on the packed package
pnpm --dir mcp test
pnpm --dir site dev # http://localhost:5173/chile-kit/
```

CI runs all of them on Node 22 and 24. A pull request needs a green CI to be merged.

## Guidelines

- **Zero runtime dependencies** in `@gvelasquez760/chile-kit`, and only web-standard APIs (no Node built-ins).
- **Test every behavior.** Coverage is held at 100% for statements, branches, functions and lines.
- **Cite a source for data changes.** Region, province and commune codes come from Decreto 1115 (2018); bank codes come from the CMF. Link the source in the pull request.
- **Same output everywhere.** Formatting must not depend on the runtime's time zone or ICU data.
- **Conventional Commits** for commit messages and pull request titles, for example `feat(regions): add province lookup by name` or `fix(rut): accept lowercase k`. Pull requests are squash-merged.

## Releases

Maintainers bump the version in `package.json`, `mcp/package.json`, `jsr.json` and `mcp/server.json`, add a `CHANGELOG.md` entry, and push a `v*` tag. The release workflow publishes to npm with provenance and to GitHub Packages.
