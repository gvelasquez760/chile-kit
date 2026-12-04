# Changelog

## 1.0.0 — 2026-12-04

First public release as `@gvelasquez760/chile-kit` (MIT).

### Added

- **`/regions`**: Chile's 16 regions, 56 provinces and 346 communes with official CUT codes (Decreto 1115, 2018), ISO 3166-2 ids and slugs; `getRegion`, `findRegion`, `getProvince`, `getCommune`, `findCommune`, `searchCommunes` (accent-insensitive, alternative spellings), `getCommunesByRegion`, `getCommunesByProvince`, `getProvincesByRegion`.
- **`/indicators`**: UF, UTM, dólar observado and euro from mindicador.cl through the global `fetch`; `getIndicator`, `getIndicators`, pluggable cache (`createMemoryCache`, default one-hour TTL), `fetchOptions` passthrough (Next.js `revalidate`), timeout and abort signal, typed `IndicatorError`.
- **`/iva`**: `IVA_RATE`, `ivaFromNet`, `grossFromNet`, `netFromGross`, `ivaFromGross`, `splitGross`, `lineAmount`, `invoiceTotals`, `roundClp`; exact integer rounding, IVA once on the net total.
- **`/banks`**: CMF-supervised banks with their three-digit codes and brands, account types; `getBank`, `findBank`, `getAccountType`.
- **`/date`**: `America/Santiago` formatting identical on server and client: `formatChileDate`, `formatChileTime`, `formatChileDateTime`, `toChileISODate`, `chileToday`, `getChileDateParts`.
- MCP server package `@gvelasquez760/chile-kit-mcp`, docs site, Next.js example.

### Carried over

`/rut`, `/clp`, `/phone`, `/wa` and `/name` are unchanged in behavior from the private predecessor package (0.4.0).
