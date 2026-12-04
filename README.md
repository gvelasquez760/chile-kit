<div align="center">

<img src=".github/assets/logo.svg" alt="chile-kit logo" width="112" height="112">

# chile-kit

**Chilean stuff for AI agents (and humans): RUT, CLP, IVA, regions and communes, banks, UF/UTM and Santiago dates. Zero deps, typed, MCP-ready.**

[![npm version](https://img.shields.io/npm/v/@gvelasquez760/chile-kit)](https://www.npmjs.com/package/@gvelasquez760/chile-kit)
[![CI](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![bundle size](https://img.shields.io/bundlejs/size/@gvelasquez760/chile-kit)](https://bundlejs.com/?q=@gvelasquez760/chile-kit)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-support-ff5e5b?logo=ko-fi&logoColor=white)](https://ko-fi.com/gvelasquez760)

[Docs and playground](https://gvelasquez760.github.io/chile-kit/) · [MCP server](mcp/) · [llms.txt](https://gvelasquez760.github.io/chile-kit/llms.txt) · [Next.js example](examples/next/)

</div>

Every Chilean product ends up writing the same helpers: a RUT validator, a peso formatter, a regions and communes list, a UF fetcher, a date formatter that shows Santiago time on a UTC server. chile-kit is those helpers done once, carefully: typed, tested to 100% coverage, zero dependencies, tree-shakeable by subpath, and identical output on the server and in the browser. It ships with an [MCP server](mcp/) so AI agents get the same tools.

## Install

```sh
npm install @gvelasquez760/chile-kit
pnpm add @gvelasquez760/chile-kit
yarn add @gvelasquez760/chile-kit
bun add @gvelasquez760/chile-kit
```

ESM only. Node 22.12 or newer, modern browsers, Next.js (Server and Client Components, Route Handlers, middleware, Edge), Deno and Bun. No Node-only APIs.

## For AI agents (MCP)

[`@gvelasquez760/chile-kit-mcp`](mcp/) is a stdio MCP server with 12 tools: `validate_rut`, `format_rut`, `format_clp`, `normalize_phone`, `whatsapp_link`, `search_communes`, `get_region`, `list_banks`, `iva_from_net`, `iva_from_gross`, `get_indicators` (live) and `format_date_chile`.

**Claude Code**

```sh
claude mcp add chile-kit -- npx -y @gvelasquez760/chile-kit-mcp
```

**Claude Desktop** (`claude_desktop_config.json`) and **Cursor** (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "chile-kit": {
      "command": "npx",
      "args": ["-y", "@gvelasquez760/chile-kit-mcp"]
    }
  }
}
```

Agents that read docs instead of calling tools: [llms.txt](https://gvelasquez760.github.io/chile-kit/llms.txt).

## En español

Utilidades chilenas para TypeScript y agentes de IA, sin dependencias:

- **Validar RUT** y calcular el dígito verificador: `isValidRut("12.345.678-5")`, `formatRut("123456785")`.
- **Formatear pesos chilenos**: `formatCLP(1234567)` → `"$1.234.567"`.
- **Calcular IVA** (19%) desde neto o bruto, con redondeo SII: `splitGross(9990)`.
- **Lista de regiones y comunas de Chile** con código CUT oficial, ISO y slug: `getCommunesByRegion("RM")`, `findCommune("ñuñoa")`.
- **Valor UF, UTM y dólar hoy** desde mindicador.cl: `await getIndicator("uf")`.
- **Códigos de bancos** para transferencias (CMF/SBIF): `getBank("012")` → BancoEstado.
- **Fechas en hora de Chile** (America/Santiago) sin errores de hidratación: `formatChileDateTime(fecha)`.

Documentación y playground: <https://gvelasquez760.github.io/chile-kit/>

## Quick start

```ts
import { formatRut, isValidRut } from "@gvelasquez760/chile-kit/rut";
import { formatCLP } from "@gvelasquez760/chile-kit/clp";
import { splitGross } from "@gvelasquez760/chile-kit/iva";
import { findCommune } from "@gvelasquez760/chile-kit/regions";
import { formatChileDateTime } from "@gvelasquez760/chile-kit/date";

isValidRut("12.345.678-5"); // true
formatRut("123456785"); // "12.345.678-5"
formatCLP(1234567); // "$1.234.567"
splitGross(9990); // { net: 8395, iva: 1595, gross: 9990 }
findCommune("nunoa")?.code; // "13120"
formatChileDateTime(new Date()); // "04-12-2026 14:05", Santiago time on any server
```

Everything is also exported from the package root (`import { formatRut } from "@gvelasquez760/chile-kit"`); with `sideEffects: false`, bundlers keep only what you use (importing `formatRut` from the root adds about 270 bytes).

## Modules

| Subpath                      | What it does                                          |
| ---------------------------- | ----------------------------------------------------- |
| [`/rut`](#rut)               | Validate (modulo 11), normalize and format RUTs       |
| [`/clp`](#clp)               | Format Chilean pesos and numbers, hydration-safe      |
| [`/iva`](#iva)               | 19% IVA from net or gross, SII-style invoice totals   |
| [`/phone`](#phone)           | Chilean mobiles to E.164 and display form             |
| [`/wa`](#wa)                 | WhatsApp `wa.me` links                                |
| [`/name`](#name)             | Title-case person names                               |
| [`/date`](#date)             | Dates and times in `America/Santiago`                 |
| [`/regions`](#regions)       | 16 regions, 56 provinces, 346 communes with CUT codes |
| [`/banks`](#banks)           | Bank codes (CMF/SBIF) and account types for transfers |
| [`/indicators`](#indicators) | UF, UTM, dólar observado and euro from mindicador.cl  |

### rut

```ts
import { formatRut, isValidRut, normalizeRut } from "@gvelasquez760/chile-kit/rut";

isValidRut("12.345.678-5"); // true
isValidRut("10.000.013-k"); // true (K verifier, any case)
isValidRut("12.345.678-4"); // false: wrong verifier
isValidRut("00-0"); // false: passes modulo 11, but no real RUT is all zeros
normalizeRut(" 12.345.678-5 "); // "123456785"     store this
formatRut("123456785"); // "12.345.678-5"  show this
formatRut("7"); // "7"             too short to parse: comes back as-is
```

Syntactic check only (factors 2..7, 10 → K, 11 → 0; body of 1 to 9 digits). It does not query SII.

### clp

```ts
import { fmtClp, fmtNumber, formatCLP, formatNumber } from "@gvelasquez760/chile-kit/clp";

formatCLP(1234567); // "$1.234.567"
formatCLP(1999.6); // "$2.000"   CLP has no cents
formatCLP(-5000); // "$-5.000"
formatNumber(1234.5); // "1.234,5"  up to 3 decimals
fmtClp(null); // "—"        nullish-safe variant for tables
fmtClp(Number.NaN); // "—"        never "$NaN"
fmtNumber(undefined); // "—"
```

Deliberately not built on `Intl.NumberFormat`: its output depends on the runtime's ICU data (Safari spaces the `$` differently), which breaks React hydration. These functions emit the bytes Node's es-CL produces, on every runtime; a test pins that parity.

### iva

```ts
import {
  grossFromNet,
  invoiceTotals,
  ivaFromNet,
  netFromGross,
  splitGross,
} from "@gvelasquez760/chile-kit/iva";

ivaFromNet(10000); // 1900
grossFromNet(10000); // 11900
netFromGross(11900); // 10000
splitGross(9990); // { net: 8395, iva: 1595, gross: 9990 }, net + iva === gross always
ivaFromNet(1050); // 200: exact integer math, never 199 from 199.4999…

invoiceTotals([
  { unitPrice: 1050, quantity: 2 },
  { unitPrice: 2590, quantity: 1.5, discount: 85 },
  { unitPrice: 5000, exempt: true },
]);
// { lines: [2100, 3800, 5000], net: 5900, exempt: 5000, iva: 1121, total: 12021 }
```

Rules: amounts are whole pesos; rounding is half up (half away from zero for credit notes); each line is rounded, and IVA is computed once on the net total (per-line IVA can drift a peso per line). Every function takes an optional `rate` (fraction, default `IVA_RATE = 0.19`). `roundClp(n)` rounds any amount to pesos.

### phone

```ts
import {
  formatChileanPhone,
  isValidChileanMobile,
  normalizeChileanPhone,
} from "@gvelasquez760/chile-kit/phone";

normalizeChileanPhone("9 1234 5678"); // "+56912345678" (E.164, store this)
normalizeChileanPhone("(+56) 9-1234-5678"); // "+56912345678"
normalizeChileanPhone("221234567"); // null: landline
formatChileanPhone("56912345678"); // "+56 9 1234 5678"
formatChileanPhone("not a phone"); // "not a phone" (safe fallback)
isValidChileanMobile("912345678"); // true
```

### wa

```ts
import { buildWaLink } from "@gvelasquez760/chile-kit/wa";

buildWaLink("+56 9 1234 5678"); // "https://wa.me/56912345678"
buildWaLink("912345678", "Hola, ¿sigue disponible?");
// "https://wa.me/56912345678?text=Hola%2C%20%C2%BFsigue%20disponible%3F"
buildWaLink("12345678"); // "https://wa.me/56912345678" (legacy 8-digit mobile)
buildWaLink("+54 11 1234 5678"); // "https://wa.me/541112345678" (non-Chilean passes through)
buildWaLink("sin número"); // null: render no button instead of a broken link
```

### name

```ts
import { titleCaseName } from "@gvelasquez760/chile-kit/name";

titleCaseName("MARÍA DE LOS ÁNGELES PÉREZ"); // "María de los Ángeles Pérez"
titleCaseName("bernardo o'higgins"); // "Bernardo O'Higgins"
titleCaseName("  maría-josé   rojas "); // "María-José Rojas"
titleCaseName("ABC Estética"); // "ABC Estética": mixed-case input keeps acronyms and inner caps
```

### date

```ts
import {
  chileToday,
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  toChileISODate,
} from "@gvelasquez760/chile-kit/date";

const at = "2026-12-05T02:30:00Z"; // 23:30 on Dec 4 in Santiago
formatChileDate(at); // "04-12-2026"
formatChileDate(at, "medium"); // "4 dic 2026"
formatChileDate(at, "long"); // "4 de diciembre de 2026"
formatChileDate(at, "full"); // "viernes, 4 de diciembre de 2026"
formatChileTime(at); // "23:30"
formatChileDateTime(at, "long"); // "4 de diciembre de 2026, 23:30"
toChileISODate(at); // "2026-12-04"
chileToday(); // today in Chile, wherever the code runs
formatChileDate(null); // ""
```

Always `America/Santiago` (daylight saving included), whatever the server time zone. `Intl` is used only to convert the instant to Santiago's numeric calendar fields; every string is assembled from fixed es-CL tables, so the server-rendered HTML and the browser produce the same bytes. Inputs: `Date`, epoch milliseconds or ISO string.

### regions

```ts
import {
  COMMUNES,
  REGIONS,
  findCommune,
  findRegion,
  getCommune,
  getCommunesByRegion,
  getProvincesByRegion,
  getRegion,
  searchCommunes,
} from "@gvelasquez760/chile-kit/regions";

REGIONS.length; // 16, north to south
getRegion("RM"); // { id: "RM", code: "13", iso: "CL-RM", name: "Metropolitana de Santiago", abbreviation: "RM", romanNumber: "RM" }
getRegion(16)?.name; // "Ñuble"  also "16", "NB", "CL-NB", "NUBLE"
findRegion("Región del Biobío")?.id; // "BI"
getProvincesByRegion("NB"); // Diguillín, Itata, Punilla
getCommunesByRegion("NB").length; // 21
getCommune("13120"); // { id: "nunoa", code: "13120", name: "Ñuñoa", provinceCode: "131", regionCode: "13" }
getCommune(1101)?.name; // "Iquique"  numeric codes and slugs work too
findCommune("ÑUÑOA")?.code; // "13120"  accent, case and punctuation-insensitive
findCommune("La Calera")?.name; // "Calera"  common alternative spellings
searchCommunes("conce"); // [Concepción]
searchCommunes("san", { region: "RM", limit: 5 });
```

Region `id` is the ISO 3166-2 suffix (`RM`, `NB`), `code` the official CUT. `romanNumber` is kept as a secondary field: by law (Ley 21.074) regions are identified by name. The dataset is about 6 KB gzipped and stays out of bundles that do not import `/regions`.

### banks

```ts
import { ACCOUNT_TYPES, BANKS, findBank, getBank } from "@gvelasquez760/chile-kit/banks";

getBank("012")?.shortName; // "BancoEstado"
getBank(1)?.name; // "Banco de Chile"
findBank("Banco Edwards")?.code; // "001": brands map to their bank
findBank("itau")?.code; // "039"
ACCOUNT_TYPES; // checking "Cuenta corriente", demand "Cuenta vista", rut "CuentaRUT", savings "Cuenta de ahorro"
```

Banks supervised by the CMF, with the three-digit code (ex-SBIF) transfer forms use. Cooperatives and prepaid-card issuers are not banks and are not listed.

### indicators

```ts
import {
  createMemoryCache,
  getIndicator,
  getIndicators,
  IndicatorError,
} from "@gvelasquez760/chile-kit/indicators";

const uf = await getIndicator("uf");
// { code: "uf", name: "Unidad de fomento (UF)", value: 39643.59, date: "2026-12-04" }
const usd = await getIndicator("dolar", { date: "2026-12-01" });
const { utm, euro } = await getIndicators(["utm", "euro"]);

try {
  await getIndicator("dolar", { date: "2026-12-05" }); // a Saturday: no value
} catch (error) {
  if (error instanceof IndicatorError) error.reason; // "not-found" | "network" | "http" | "invalid-response"
}
```

Options: `date` (`YYYY-MM-DD`), `cache` (any `{ get, set }`, sync or async; default in-memory with a one-hour TTL; `null` disables it; `createMemoryCache(ttlMs)` builds your own), `fetchOptions` (passed straight to `fetch`), `timeoutMs` (default 10 s), `signal`, `fetch`, `baseUrl`. Uses the global `fetch`; no dependencies.

## Next.js

Pure ESM with subpath exports and types that resolve under `moduleResolution: "bundler"` and `"node16"`. No Node-only APIs, so every module runs in Server Components, Client Components, Route Handlers, middleware and the Edge runtime. `sideEffects: false` keeps unused modules (like the communes dataset) out of client bundles.

```tsx
// app/page.tsx (Server Component): UF cached by Next.js for an hour
import { formatCLP } from "@gvelasquez760/chile-kit/clp";
import { getIndicator } from "@gvelasquez760/chile-kit/indicators";

export default async function Page() {
  const uf = await getIndicator("uf", { fetchOptions: { next: { revalidate: 3600 } } });
  return <p>UF hoy: {formatCLP(uf.value)}</p>;
}
```

```tsx
"use client";
// Same string on the UTC server and in the browser in Chile: no hydration mismatch.
import { formatChileDateTime } from "@gvelasquez760/chile-kit/date";

export function OrderDate({ at }: { at: string }) {
  return <time dateTime={at}>{formatChileDateTime(at, "long")}</time>;
}
```

A complete app (cached UF, client RUT form, region and commune selects) lives in [`examples/next`](examples/next/), and CI builds it on every change. More snippets: [docs/nextjs](https://gvelasquez760.github.io/chile-kit/nextjs/).

## Design principles

- **Zero runtime dependencies.** Nothing to audit, nothing to update, nothing to break.
- **Runs everywhere.** Only web-standard APIs (`fetch`, `Intl`, `AbortController`); the package type-checks without Node types.
- **Same output on server and client.** No formatting depends on the runtime's ICU data or time zone.
- **Normalize for storage, format for display.** `normalizeRut` and `normalizeChileanPhone` give the canonical value you persist and compare; `formatRut` and `formatChileanPhone` give what humans read.
- **Display-safe.** Formatters accept `null`/`undefined` and degrade to `""`, `"—"` or the input instead of throwing mid-render.
- **Official data, cited.** CUT codes from the decree that defines them, bank codes from the regulator.
- **Strict TypeScript, 100% test coverage**, Biome, knip and dependency-cruiser in CI; `publint` and `attw` check the published package.

## Data sources and credits

- **Regions, provinces and communes.** The record shape builds on the community dataset [juanbrujo/chile-regiones-comunas](https://github.com/juanbrujo/chile-regiones-comunas) (MIT) by [@juanbrujo](https://github.com/juanbrujo) and its contributors, which grew out of [this 2016 gist](https://gist.github.com/juanbrujo/0fd2f4d126b3ce5a95a7dd1f28b3d8dd). The format with region abbreviations as `id` and accent-free commune slugs comes from Gary Velásquez's 2022 contribution to that gist. Codes (CUT), names and provinces were verified one by one against the official source: [Decreto 1115 (2018)](https://www.bcn.cl/leychile/navegar?idNorma=1123248) of the Ministerio del Interior y Seguridad Pública, which created the Ñuble region codes. Region ids are the [ISO 3166-2:CL](https://www.iso.org/obp/ui/#iso:code:3166:CL) codes.
- **Banks.** [CMF, Entidades fiscalizadas: Bancos](https://www.cmfchile.cl/portal/principal/623/w4-propertyvalue-29280.html), checked 2026-12-04.
- **Indicators.** [mindicador.cl](https://mindicador.cl), which republishes Banco Central de Chile and SII values.

## Contributing

Issues and pull requests are welcome. The repository is a pnpm workspace: the package at the root, the MCP server in [`mcp/`](mcp/), the Next.js example in [`examples/next/`](examples/next/) and the docs site in [`site/`](site/).

```sh
pnpm install
pnpm check          # lint + typecheck + knip + dependency-cruiser + tests with coverage
pnpm build          # dist/ (tsup) + .d.ts (tsc)
pnpm check:package  # publint + are-the-types-wrong on the packed tarball
pnpm --dir mcp test
pnpm --dir site dev # docs site at http://localhost:5173/chile-kit/
```

Keep the zero-dependency rule, add tests for every behavior (coverage is held at 100%), and cite a source for any data change. Releases: bump the version, add a `CHANGELOG.md` entry and push a `v*` tag; the release workflow publishes to npm (with provenance) and GitHub Packages.

## Support

If chile-kit saves you time, you can buy me a coffee:

<a href="https://ko-fi.com/gvelasquez760"><img src="https://storage.ko-fi.com/cdn/kofi3.png?v=6" alt="Buy Me a Coffee at ko-fi.com" height="36"></a>

## License

[MIT](LICENSE) © Gary Velásquez
