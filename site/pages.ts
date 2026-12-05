// Page metadata for the docs site: one entry per URL. The Vite layout plugin
// (vite.config.ts) reads it to build <head>, the nav and sitemap.xml.

export const SITE_URL = "https://gvelasquez760.github.io/chile-kit/";
export const BASE = "/chile-kit/";

/** The published npm packages; every npm link and badge on the site is built from these names. */
export const PACKAGES = ["chile-kit", "chile-kit-mcp"] as const;
export type PackageName = (typeof PACKAGES)[number];
export const npmUrl = (name: PackageName) => `https://www.npmjs.com/package/${name}`;

/** The MCP server's name on the official MCP Registry (mcp/server.json). */
export const MCP_REGISTRY_NAME = "io.github.gvelasquez760/chile-kit";
export const MCP_REGISTRY_URL = `https://registry.modelcontextprotocol.io/v0/servers?search=${MCP_REGISTRY_NAME}`;

export interface Page {
  /** URL segment; "" is the home page. */
  readonly slug: string;
  /** Short label for the nav. */
  readonly nav: string;
  readonly title: string;
  readonly description: string;
  /** Page language. Default "en". */
  readonly lang?: "en" | "es";
  /** Slug of the equivalent page in the other language (hreflang and the EN/ES switch). */
  readonly alternate?: string;
}

export const PAGES: readonly Page[] = [
  {
    slug: "",
    nav: "Home",
    alternate: "es",
    title: "chile-kit: Chilean utilities for AI agents and TypeScript",
    description:
      "The toolkit for building software in Chile: validate RUT, format CLP, IVA, regions and communes, banks, UF/UTM and Santiago dates. Typed, zero dependencies, MCP-ready.",
  },
  {
    slug: "rut",
    alternate: "es/validar-rut",
    nav: "RUT",
    title: "Validate and format a Chilean RUT in JavaScript · chile-kit",
    description:
      "Validate a Chilean RUT (dígito verificador, modulo 11), normalize it for storage and format it as 12.345.678-5. TypeScript, zero dependencies.",
  },
  {
    slug: "clp",
    alternate: "es/formatear-pesos-chilenos",
    nav: "CLP",
    title: "Format Chilean pesos (CLP) in JavaScript · chile-kit",
    description:
      "Format Chilean pesos as $1.234.567 with es-CL separators, identical on server and browser (no hydration mismatch). TypeScript, zero dependencies.",
  },
  {
    slug: "iva",
    alternate: "es/calcular-iva",
    nav: "IVA",
    title: "Chilean IVA calculator: net, gross and invoice totals · chile-kit",
    description:
      "Compute Chile's 19% IVA from net or gross amounts and SII-style invoice totals with exact integer rounding. TypeScript, zero dependencies.",
  },
  {
    slug: "phone",
    alternate: "es/validar-telefono",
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
    alternate: "es/fechas-chile-nextjs",
    nav: "Dates",
    title: "Format dates in America/Santiago without hydration mismatch · chile-kit",
    description:
      "Format dates and times in Chile's time zone (America/Santiago) from a UTC server, with identical output on server and client. TypeScript, zero dependencies.",
  },
  {
    slug: "regions",
    alternate: "es/regiones-comunas-json",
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
    alternate: "es/valor-uf",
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
  {
    slug: "zod",
    nav: "Zod",
    title: "Zod schemas for Chilean RUT, phone, CLP and communes · chile-kit",
    description:
      "Ready-made zod schemas for Chilean forms: RUT, mobile phone (E.164), CLP amounts, region and commune CUT codes. Works with react-hook-form.",
  },
  {
    slug: "agents",
    nav: "AI agents",
    title: "chile-kit for AI coding agents: skill, Cursor rules, MCP, prompts",
    description:
      "Make Claude Code, Cursor and other coding agents use chile-kit for Chilean data: a Claude Code skill, Cursor rules, the MCP server and prompts.",
  },
  {
    slug: "es",
    nav: "Inicio",
    lang: "es",
    alternate: "",
    title: "chile-kit: el kit para construir software en Chile",
    description:
      "Validar RUT, formatear pesos chilenos, calcular IVA, regiones y comunas con código CUT, bancos, UF y fechas de Chile en TypeScript, sin dependencias.",
  },
  {
    slug: "es/validar-rut",
    nav: "Validar RUT",
    lang: "es",
    alternate: "rut",
    title: "Validar RUT en JavaScript y TypeScript · chile-kit",
    description:
      "Cómo validar un RUT chileno en JavaScript: dígito verificador con módulo 11, cualquier formato, K mayúscula o minúscula, y normalizarlo para guardarlo.",
  },
  {
    slug: "es/digito-verificador",
    nav: "Dígito verificador",
    lang: "es",
    title: "Calcular el dígito verificador de un RUT (módulo 11) · chile-kit",
    description:
      "Calcula el dígito verificador de un RUT chileno con el algoritmo módulo 11 en JavaScript: factores 2 a 7, 10 es K y 11 es 0. Con ejemplo y código.",
  },
  {
    slug: "es/formatear-rut-input",
    nav: "RUT en un input",
    lang: "es",
    title: "Formatear el RUT mientras se escribe en un input de React · chile-kit",
    description:
      "Formatea el RUT con puntos y guion mientras el usuario escribe en un input de React o Next.js, sin que el cursor salte. Código listo para copiar.",
  },
  {
    slug: "es/calcular-iva",
    nav: "Calcular IVA",
    lang: "es",
    alternate: "iva",
    title: "Calcular IVA en TypeScript (19%, redondeo SII) · chile-kit",
    description:
      "Calcula el IVA chileno de 19% desde el neto o el bruto en TypeScript, con redondeo SII exacto y totales de factura donde neto + IVA = total.",
  },
  {
    slug: "es/formatear-pesos-chilenos",
    nav: "Pesos chilenos",
    lang: "es",
    alternate: "clp",
    title: "Formatear pesos chilenos (CLP) en React sin errores de hidratación · chile-kit",
    description:
      "Formatea montos en pesos chilenos como $1.234.567 en React y Next.js, con el mismo resultado en el servidor y el navegador (sin hydration mismatch).",
  },
  {
    slug: "es/valor-uf",
    nav: "Valor UF",
    lang: "es",
    alternate: "indicators",
    title: "Obtener el valor de la UF hoy en Node.js y Next.js · chile-kit",
    description:
      "Obtén el valor de la UF, UTM, dólar observado y euro en pesos desde Node.js o Next.js, con caché, timeout y la API oficial de la CMF como respaldo.",
  },
  {
    slug: "es/validar-telefono",
    nav: "Teléfonos",
    lang: "es",
    alternate: "phone",
    title: "Validar celulares chilenos y convertirlos a E.164 · chile-kit",
    description:
      "Valida números de celular chilenos en JavaScript y normalízalos a +569XXXXXXXX (E.164) para guardarlos, enviar SMS o crear links de WhatsApp.",
  },
  {
    slug: "es/regiones-comunas-json",
    nav: "Regiones y comunas",
    lang: "es",
    alternate: "regions",
    title: "Regiones y comunas de Chile en JSON con código CUT · chile-kit",
    description:
      "Lista de las 16 regiones, 56 provincias y 346 comunas de Chile en JSON, con código CUT oficial (Decreto 1115), ISO 3166-2 y slugs. Descarga o usa en código.",
  },
  {
    slug: "es/fechas-chile-nextjs",
    nav: "Fechas de Chile",
    lang: "es",
    alternate: "date",
    title: "Fechas en hora de Chile en Next.js sin errores de hidratación · chile-kit",
    description:
      "Muestra fechas y horas en America/Santiago desde un servidor en UTC en Next.js, con el mismo texto en servidor y navegador. Sin hydration mismatch.",
  },
];
