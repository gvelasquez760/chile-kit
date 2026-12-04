# Changelog

All notable changes to `@gvelasquez760/chile-kit` and `@gvelasquez760/chile-kit-mcp` are documented in this
file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and both packages
follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-04

First public release under the MIT license.

### Added

- `/regions`: Chile's 16 regions, 56 provinces and 346 communes with official CUT codes (Decreto 1115, 2018), ISO 3166-2 codes and URL slugs. Lookups by code, slug, abbreviation or name (`getRegion`, `findRegion`, `getProvince`, `getCommune`, `findCommune`), accent-insensitive `searchCommunes` that knows alternative spellings, and lists by region or province.
- `/indicators`: UF, UTM, dólar observado and euro from mindicador.cl through the global `fetch`, with `getIndicator` and `getIndicators`, a pluggable cache (in-memory, one-hour TTL by default), a `fetchOptions` passthrough for Next.js `revalidate`, timeout and abort signal support, and a typed `IndicatorError`.
- `/iva`: 19% IVA from net or gross amounts with exact integer rounding (`ivaFromNet`, `grossFromNet`, `netFromGross`, `ivaFromGross`, `splitGross`), invoice lines and totals with IVA computed once on the net (`lineAmount`, `invoiceTotals`), and `roundClp`.
- `/banks`: CMF-supervised banks with their three-digit codes and brand names, and the common account types (`getBank`, `findBank`, `getAccountType`).
- `/date`: `America/Santiago` formatting that gives identical output on the server and in the browser (`formatChileDate`, `formatChileTime`, `formatChileDateTime`, `toChileISODate`, `chileToday`, `getChileDateParts`).
- `@gvelasquez760/chile-kit-mcp`: a stdio MCP server with 12 tools covering RUT, CLP, phones, WhatsApp links, communes, regions, banks, IVA, live indicators and dates.
- Documentation site with a playground, `llms.txt` and `llms-full.txt`, and a Next.js example app built in CI.

### Changed

- `/rut`, `/clp`, `/phone`, `/wa` and `/name` come from the private predecessor package (0.4.0) with their behavior unchanged; the package is now published as `@gvelasquez760/chile-kit`.

[Unreleased]: https://github.com/gvelasquez760/chile-kit/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/gvelasquez760/chile-kit/releases/tag/v1.0.0
