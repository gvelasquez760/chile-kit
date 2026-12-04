// Page metadata for the docs site: one entry per URL. The Vite layout plugin
// (vite.config.ts) reads it to build <head>, the nav and sitemap.xml.

export const SITE_URL = "https://gvelasquez760.github.io/chile-kit/";
export const BASE = "/chile-kit/";

export interface Page {
  /** URL segment; "" is the home page. */
  readonly slug: string;
  /** Short label for the nav. */
  readonly nav: string;
  readonly title: string;
  readonly description: string;
}

export const PAGES: readonly Page[] = [
  {
    slug: "",
    nav: "Home",
    title: "chile-kit: Chilean utilities for AI agents and TypeScript",
    description:
      "The toolkit for building software in Chile: validate RUT, format CLP, IVA, regions and communes, banks, UF/UTM and Santiago dates. Typed, zero dependencies, MCP-ready.",
  },
  {
    slug: "rut",
    nav: "RUT",
    title: "Validate and format a Chilean RUT in JavaScript · chile-kit",
    description:
      "Validate a Chilean RUT (dígito verificador, modulo 11), normalize it for storage and format it as 12.345.678-5. TypeScript, zero dependencies.",
  },
  {
    slug: "clp",
    nav: "CLP",
    title: "Format Chilean pesos (CLP) in JavaScript · chile-kit",
    description:
      "Format Chilean pesos as $1.234.567 with es-CL separators, identical on server and browser (no hydration mismatch). TypeScript, zero dependencies.",
  },
  {
    slug: "iva",
    nav: "IVA",
    title: "Chilean IVA calculator: net, gross and invoice totals · chile-kit",
    description:
      "Compute Chile's 19% IVA from net or gross amounts and SII-style invoice totals with exact integer rounding. TypeScript, zero dependencies.",
  },
  {
    slug: "phone",
    nav: "Phone",
    title: "Normalize Chilean mobile numbers to E.164 · chile-kit",
    description:
      "Normalize Chilean mobile phone numbers to +569XXXXXXXX (E.164) and format them as +56 9 1234 5678. TypeScript, zero dependencies.",
  },
  {
    slug: "wa",
    nav: "WhatsApp",
    title: "Build WhatsApp wa.me links for Chilean numbers · chile-kit",
    description:
      "Build wa.me WhatsApp chat links from any Chilean phone format, with a URL-encoded prefilled message. TypeScript, zero dependencies.",
  },
  {
    slug: "name",
    nav: "Names",
    title: "Title-case Chilean and Spanish person names · chile-kit",
    description:
      "Normalize person names from registries and forms: MARÍA DE LOS ÁNGELES PÉREZ → María de los Ángeles Pérez. TypeScript, zero dependencies.",
  },
  {
    slug: "date",
    nav: "Dates",
    title: "Format dates in America/Santiago without hydration mismatch · chile-kit",
    description:
      "Format dates and times in Chile's time zone (America/Santiago) from a UTC server, with identical output on server and client. TypeScript, zero dependencies.",
  },
  {
    slug: "regions",
    nav: "Regions",
    title: "Regiones y comunas de Chile: JSON with CUT codes · chile-kit",
    description:
      "All 16 regions, 56 provinces and 346 communes of Chile with official CUT codes, ISO 3166-2 and slugs. Search, filter and download the JSON.",
  },
  {
    slug: "banks",
    nav: "Banks",
    title: "Chilean bank codes (CMF/SBIF) for transfers · chile-kit",
    description:
      "List of banks in Chile with their CMF (ex-SBIF) codes and account types for transfer forms: BancoEstado 012, Banco de Chile 001, BCI 016…",
  },
  {
    slug: "indicators",
    nav: "UF / UTM",
    title: "UF, UTM, dólar and euro today from mindicador.cl · chile-kit",
    description:
      "Fetch today's UF, UTM, dólar observado and euro in Chilean pesos with a typed client, pluggable cache and Next.js revalidate support.",
  },
  {
    slug: "mcp",
    nav: "MCP",
    title: "Chile MCP server for AI agents (Claude, Cursor) · chile-kit",
    description:
      "An MCP server that gives AI agents Chilean tools: validate RUT, CLP, IVA, communes, banks, live UF/UTM and Santiago dates. One npx command.",
  },
  {
    slug: "nextjs",
    nav: "Next.js",
    title: "Use chile-kit in Next.js 16 (App Router) · chile-kit",
    description:
      "Copy-paste snippets for chile-kit in Next.js: Server Components with cached UF, client RUT validation, region/commune selects and Edge runtime.",
  },
];
