// MCP server exposing chile-kit as tools for AI agents.
//
// Every tool returns its result as JSON text. Inputs are validated with zod
// before they reach chile-kit; invalid business input (a bad RUT, an unknown
// commune) is a normal result, not an error, so the agent can act on it.

import {
  ACCOUNT_TYPES,
  BANKS,
  buildWaLink,
  type ChileDateStyle,
  findCommune,
  findRegion,
  formatChileanPhone,
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  formatCLP,
  formatRut,
  getCommunesByRegion,
  getIndicator,
  getProvincesByRegion,
  getRegion,
  INDICATOR_CODES,
  type IndicatorValue,
  isValidRut,
  ivaFromNet,
  normalizeChileanPhone,
  normalizeRut,
  REGIONS,
  roundClp,
  searchCommunes,
  splitGross,
  toChileISODate,
} from "@gvelasquez760/chile-kit";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import pkg from "../package.json" with { type: "json" };

/** Options for {@link createServer}. */
export interface ServerOptions {
  /** `fetch` used by `get_indicators`. Default: the global `fetch`. */
  readonly fetch?: typeof fetch;
}

function json(value: unknown): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }] };
}

function failure(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;
const LIVE = { readOnlyHint: true, openWorldHint: true } as const;

const rate = z
  .number()
  .min(0)
  .lt(1)
  .optional()
  .describe("Tax rate as a fraction. Default 0.19 (Chile's IVA).");

/** Build the server with every tool registered. Connect it to any MCP transport. */
export function createServer(options: ServerOptions = {}): McpServer {
  const server = new McpServer(
    { name: "chile-kit", version: pkg.version },
    {
      instructions:
        "Chilean data and formatting: RUT, pesos (CLP), IVA, regions and communes, banks, UF/UTM/dólar/euro and dates. Amounts are whole Chilean pesos, dates are shown in America/Santiago, and get_indicators is the only tool that uses the network (mindicador.cl).",
    },
  );

  server.registerTool(
    "validate_rut",
    {
      title: "Validate RUT",
      annotations: READ_ONLY,
      description:
        "Check a Chilean RUT (national ID / tax number) with the modulo-11 verifier digit. Accepts any format: '12.345.678-5', '123456785', '12345678-5'. Syntactic check only, no registry lookup.",
      inputSchema: z.strictObject({ rut: z.string().describe("The RUT to check, in any format.") }),
    },
    ({ rut }) =>
      json({
        valid: isValidRut(rut),
        normalized: normalizeRut(rut),
        formatted: isValidRut(rut) ? formatRut(rut) : null,
      }),
  );

  server.registerTool(
    "format_rut",
    {
      title: "Format RUT",
      annotations: READ_ONLY,
      description:
        "Format a Chilean RUT for display ('12.345.678-5') and give its canonical storage form ('123456785').",
      inputSchema: z.strictObject({
        rut: z.string().describe("The RUT, with or without dots and dash."),
      }),
    },
    ({ rut }) =>
      json({ formatted: formatRut(rut), normalized: normalizeRut(rut), valid: isValidRut(rut) }),
  );

  server.registerTool(
    "format_clp",
    {
      title: "Format Chilean pesos",
      annotations: READ_ONLY,
      description:
        "Format an amount as Chilean pesos (CLP), es-CL style, no decimals: 1234567 → '$1.234.567'.",
      inputSchema: z.strictObject({ amount: z.number().finite().describe("Amount in pesos.") }),
    },
    ({ amount }) => json({ formatted: formatCLP(amount) }),
  );

  server.registerTool(
    "normalize_phone",
    {
      title: "Normalize Chilean mobile",
      annotations: READ_ONLY,
      description:
        "Normalize a Chilean mobile number to E.164 ('+56912345678') and a display form ('+56 9 1234 5678'). Accepts '912345678', '9 1234 5678', '+56 9 1234 5678'. Returns valid=false for landlines and malformed numbers.",
      inputSchema: z.strictObject({ phone: z.string().describe("The phone number, any format.") }),
    },
    ({ phone }) => {
      const e164 = normalizeChileanPhone(phone);
      return json({ valid: e164 !== null, e164, display: e164 ? formatChileanPhone(e164) : null });
    },
  );

  server.registerTool(
    "whatsapp_link",
    {
      title: "WhatsApp link",
      annotations: READ_ONLY,
      description:
        "Build a wa.me chat link for a phone number, with an optional prefilled message (URL-encoded for you).",
      inputSchema: z.strictObject({
        phone: z.string().describe("Phone number, any format. Chilean mobiles are normalized."),
        text: z.string().optional().describe("Optional message to prefill."),
      }),
    },
    ({ phone, text }) => json({ url: buildWaLink(phone, text) }),
  );

  server.registerTool(
    "search_communes",
    {
      title: "Search communes",
      annotations: READ_ONLY,
      description:
        "Search Chile's 346 communes (comunas) by name, ignoring accents and case ('nunoa' finds 'Ñuñoa'). Returns official CUT codes, slugs and region. Prefix matches first.",
      inputSchema: z.strictObject({
        query: z.string().min(1).describe("Part of a commune name."),
        region: z
          .string()
          .optional()
          .describe(
            "Optional region filter: CUT code ('13'), id ('RM'), ISO ('CL-RM') or roman numeral.",
          ),
        limit: z.number().int().min(1).max(346).optional().describe("Max results. Default 10."),
      }),
    },
    ({ query, region, limit }) => {
      if (region !== undefined && !getRegion(region)) {
        return failure(
          `Unknown region "${region}": use a CUT code ('13'), id ('RM'), ISO code ('CL-RM') or roman numeral ('XIII').`,
        );
      }
      return json(
        searchCommunes(query, { region, limit: limit ?? 10 }).map((commune) => ({
          ...commune,
          region: getRegion(commune.regionCode)?.name,
        })),
      );
    },
  );

  server.registerTool(
    "get_region",
    {
      title: "Get region",
      annotations: READ_ONLY,
      description:
        "Get one of Chile's 16 regions with its provinces and communes. Accepts a CUT code ('13'), id ('RM'), ISO code ('CL-RM'), roman numeral ('XVI'), legal abbreviation or name ('Biobío', 'Región de Ñuble'). Also accepts a commune name and returns its region.",
      inputSchema: z.strictObject({
        region: z
          .union([z.string().min(1), z.number().int()])
          .describe("Region CUT code (13 or '13'), id, ISO code, roman numeral or name."),
      }),
    },
    ({ region }) => {
      const key = String(region);
      const found = getRegion(key) ?? findRegion(key) ?? getRegion(findCommune(key)?.regionCode);
      if (!found) {
        return json({
          found: false,
          regions: REGIONS.map(({ id, code, name }) => ({ id, code, name })),
        });
      }
      return json({
        found: true,
        ...found,
        provinces: getProvincesByRegion(found.code),
        communes: getCommunesByRegion(found.code).map(({ code, id, name }) => ({ code, id, name })),
      });
    },
  );

  server.registerTool(
    "list_banks",
    {
      title: "List banks",
      annotations: READ_ONLY,
      description:
        "List banks operating in Chile with their CMF (ex-SBIF) codes, as used in transfer forms, plus the account types (cuenta corriente, vista, CuentaRUT, ahorro).",
      inputSchema: z.strictObject({}),
    },
    () => json({ banks: BANKS, accountTypes: ACCOUNT_TYPES }),
  );

  server.registerTool(
    "iva_from_net",
    {
      title: "IVA from net",
      annotations: READ_ONLY,
      description:
        "Given a net amount in pesos (IVA excluded), return the IVA and the gross total, rounded to whole pesos like SII does. Default rate 19%.",
      inputSchema: z.strictObject({
        net: z.number().finite().describe("Net amount in pesos."),
        rate,
      }),
    },
    ({ net, rate }) => {
      const iva = ivaFromNet(net, rate);
      const roundedNet = roundClp(net);
      return json({ net: roundedNet, iva, gross: roundedNet + iva });
    },
  );

  server.registerTool(
    "iva_from_gross",
    {
      title: "IVA from gross",
      annotations: READ_ONLY,
      description:
        "Split a gross price in pesos (IVA included) into net and IVA, rounded to whole pesos so net + iva = gross. Default rate 19%.",
      inputSchema: z.strictObject({
        gross: z.number().finite().describe("Gross amount in pesos."),
        rate,
      }),
    },
    ({ gross, rate }) => json(splitGross(gross, rate)),
  );

  server.registerTool(
    "get_indicators",
    {
      title: "Get economic indicators",
      annotations: LIVE,
      description:
        "Live Chilean economic indicators in pesos from mindicador.cl: UF, UTM, dólar observado (dolar) and euro, latest or for a date. Returns the values that answered and an error per indicator that did not (weekends and holidays have no new dólar or euro).",
      inputSchema: z.strictObject({
        codes: z
          .array(z.enum(INDICATOR_CODES as unknown as ["uf", "utm", "dolar", "euro"]))
          .min(1)
          .optional()
          .describe("Which indicators. Default: all four."),
        date: z
          .string()
          .regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/)
          .optional()
          .describe("Date YYYY-MM-DD. Default: latest."),
      }),
    },
    async ({ codes, date }) => {
      const wanted = codes ?? INDICATOR_CODES;
      const settled = await Promise.allSettled(
        wanted.map((code) => getIndicator(code, { date, fetch: options.fetch })),
      );
      const values: Record<string, IndicatorValue> = {};
      const errors: Record<string, string> = {};
      settled.forEach((result, index) => {
        const code = wanted[index] as string;
        // IndicatorError (network, timeout, HTTP, bad response, no value) or RangeError (bad date).
        if (result.status === "fulfilled") values[code] = result.value;
        else errors[code] = String(result.reason);
      });
      if (Object.keys(values).length === 0) return failure(Object.values(errors).join("\n"));
      return json(Object.keys(errors).length > 0 ? { values, errors } : { values });
    },
  );

  server.registerTool(
    "format_date_chile",
    {
      title: "Format date in Chile",
      annotations: READ_ONLY,
      description:
        "Format an instant in Chile's time zone (America/Santiago), whatever the server time zone. Returns the Chilean calendar date, time and es-CL text forms.",
      inputSchema: z.strictObject({
        date: z
          .string()
          .optional()
          .describe(
            "ISO date-time ('2026-12-04T17:05:00Z'), a Chilean calendar date ('2026-12-04') or epoch ms as text. Default: now.",
          ),
        style: z
          .enum(["short", "medium", "long", "full"])
          .optional()
          .describe("Date style. Default 'long'."),
      }),
    },
    ({ date, style }) => {
      const input = date === undefined ? Date.now() : /^[0-9]+$/.test(date) ? Number(date) : date;
      const isoDate = toChileISODate(input);
      if (!isoDate) return failure(`Invalid date: ${date}`);
      const s: ChileDateStyle = style ?? "long";
      return json({
        timeZone: "America/Santiago",
        isoDate,
        date: formatChileDate(input, s),
        time: formatChileTime(input),
        dateTime: formatChileDateTime(input, s),
      });
    },
  );

  return server;
}
