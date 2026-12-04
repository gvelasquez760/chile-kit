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

| Path            | Contents                                |
| --------------- | --------------------------------------- |
| `/`             | `chile-kit` (source in `src/`)          |
| `mcp/`          | `chile-kit-mcp`                         |
| `examples/next` | Next.js example app, built in CI        |
| `site/`         | Documentation site (Vite, GitHub Pages) |

## Checks

```sh
pnpm check          # Biome, typecheck, knip, dependency-cruiser, tests with 100% coverage
pnpm build          # dist/ (tsup) and .d.ts (tsc)
pnpm check:package  # publint and Are the Types Wrong on the packed package
pnpm size           # gzip budget and isolation of every subpath (after build)
pnpm check:data     # compare banks and regions with the CMF and BCN (network; after build)
pnpm --dir mcp test
pnpm --dir site dev # http://localhost:5173/chile-kit/
```

CI runs all of them on Node 22 and 24. A pull request needs a green CI to be merged.

## Guidelines

- **Zero runtime dependencies** in `chile-kit`, and only web-standard APIs (no Node built-ins).
- **Test every behavior.** Coverage is held at 100% for statements, branches, functions and lines.
- **Cite a source for data changes.** Region, province and commune codes come from Decreto 1115 (2018); bank codes come from the CMF. Link the source in the pull request.
- **Same output everywhere.** Formatting must not depend on the runtime's time zone or ICU data.
- **Conventional Commits** for commit messages and pull request titles, for example `feat(regions): add province lookup by name` or `fix(rut): accept lowercase k`. Pull requests are squash-merged.

## Releases

Releases are automatic. Every push to `main` runs the [Release workflow](.github/workflows/release.yml), where
[semantic-release](https://github.com/semantic-release/semantic-release) reads the Conventional Commits since
the last `v*` tag and decides the next version. Because pull requests are squash-merged, the pull request
title is the commit that counts.

| Commit                                                      | Release    | Example       |
| ----------------------------------------------------------- | ---------- | ------------- |
| `fix: ...`, `perf: ...`                                     | Patch      | 1.0.0 → 1.0.1 |
| `feat: ...`                                                 | Minor      | 1.0.0 → 1.1.0 |
| `feat!: ...`, `fix!: ...` or a `BREAKING CHANGE:` footer    | Major      | 1.0.0 → 2.0.0 |
| `docs`, `test`, `ci`, `build`, `chore`, `refactor`, `style` | No release |               |

When a release is due, the workflow:

1. writes the version into `package.json`, `mcp/package.json`, `jsr.json` and `mcp/server.json` in
   its own checkout (both packages always share one version) and tags `vx.y.z`;
2. does not push commits: `main` is protected, so the manifests in the repository keep the version of the
   last manual bump, and the published version comes from the tag;
3. publishes both packages to npm as `chile-kit` and `chile-kit-mcp` (trusted publishing with provenance, no token) and to GitHub Packages as the scoped mirrors `@gvelasquez760/chile-kit` and `@gvelasquez760/chile-kit-mcp`, the
   MCP server to the [MCP Registry](https://registry.modelcontextprotocol.io) from `mcp/server.json`, and the
   core to JSR when the `JSR_PUBLISH` repository variable is `"true"`;
4. creates the GitHub release with the generated notes, which are the changelog.

The workflow only runs while the `RELEASE_ENABLED` repository variable is `"true"`; it is set once npm trusted
publishing is configured for both packages. Do not edit versions by hand. To preview the next version locally:

```sh
GITHUB_TOKEN=$(gh auth token) pnpm exec semantic-release --dry-run --no-ci
```
