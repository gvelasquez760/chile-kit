import { mindicadorSource } from "@gvelasquez760/chile-kit";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServer, type ServerOptions } from "./server.js";

let client: Client | undefined;

async function connect(options: ServerOptions = {}): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createServer(options).connect(serverTransport);
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(clientTransport);
  return client;
}

afterEach(async () => {
  await client?.close();
  client = undefined;
});

/** Call a tool and parse its JSON text output. */
async function call(c: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await c.callTool({ name, arguments: args });
  const [first] = result.content as { type: string; text: string }[];
  return { isError: result.isError === true, text: first?.text ?? "" };
}

async function callJson(c: Client, name: string, args: Record<string, unknown> = {}) {
  const { isError, text } = await call(c, name, args);
  expect(isError).toBe(false);
  return JSON.parse(text);
}

const TOOLS = [
  "validate_rut",
  "format_rut",
  "rut_check_digit",
  "format_clp",
  "normalize_phone",
  "whatsapp_link",
  "search_communes",
  "get_region",
  "list_banks",
  "iva_from_net",
  "iva_from_gross",
  "get_indicators",
  "format_date_chile",
];

describe("server", () => {
  it("lists every tool with a description and an input schema", async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...TOOLS].sort());
    for (const tool of tools) {
      expect(tool.description?.length).toBeGreaterThan(30);
      expect(tool.inputSchema.type).toBe("object");
    }
  });

  it("identifies itself", async () => {
    const c = await connect();
    expect(c.getServerVersion()).toMatchObject({ name: "chile-kit", version: "1.0.0" });
  });

  it("rejects invalid input before running a tool", async () => {
    const c = await connect();
    const { isError, text } = await call(c, "format_clp", { amount: "mucho" });
    expect(isError).toBe(true);
    expect(text).toMatch(/amount/);
  });
});

describe("rut tools", () => {
  it("validate_rut", async () => {
    const c = await connect();
    expect(await callJson(c, "validate_rut", { rut: "12.345.678-5" })).toEqual({
      valid: true,
      normalized: "123456785",
      formatted: "12.345.678-5",
    });
    expect(await callJson(c, "validate_rut", { rut: "12345678-9" })).toMatchObject({
      valid: false,
      formatted: null,
    });
  });

  it("format_rut", async () => {
    const c = await connect();
    expect(await callJson(c, "format_rut", { rut: "10000013k" })).toEqual({
      formatted: "10.000.013-K",
      normalized: "10000013K",
      valid: true,
    });
  });
});

describe("money tools", () => {
  it("format_clp", async () => {
    const c = await connect();
    expect(await callJson(c, "format_clp", { amount: 1234567 })).toEqual({
      formatted: "$1.234.567",
    });
  });

  it("iva_from_net", async () => {
    const c = await connect();
    expect(await callJson(c, "iva_from_net", { net: 10000 })).toEqual({
      net: 10000,
      iva: 1900,
      gross: 11900,
    });
    expect(await callJson(c, "iva_from_net", { net: 1049.6, rate: 0.1 })).toEqual({
      net: 1050,
      iva: 105,
      gross: 1155,
    });
  });

  it("iva_from_gross", async () => {
    const c = await connect();
    expect(await callJson(c, "iva_from_gross", { gross: 9990 })).toEqual({
      net: 8395,
      iva: 1595,
      gross: 9990,
    });
    const { isError } = await call(c, "iva_from_gross", { gross: 100, rate: 1.5 });
    expect(isError).toBe(true);
  });
});

describe("phone tools", () => {
  it("normalize_phone", async () => {
    const c = await connect();
    expect(await callJson(c, "normalize_phone", { phone: "9 1234 5678" })).toEqual({
      valid: true,
      e164: "+56912345678",
      display: "+56 9 1234 5678",
    });
    expect(await callJson(c, "normalize_phone", { phone: "221234567" })).toEqual({
      valid: false,
      e164: null,
      display: null,
    });
  });

  it("whatsapp_link", async () => {
    const c = await connect();
    expect(await callJson(c, "whatsapp_link", { phone: "912345678", text: "Hola" })).toEqual({
      url: "https://wa.me/56912345678?text=Hola",
    });
    expect(await callJson(c, "whatsapp_link", { phone: "sin número" })).toEqual({ url: null });
  });
});

describe("geography tools", () => {
  it("search_communes is accent-insensitive and adds the region name", async () => {
    const c = await connect();
    const {
      communes: [nunoa],
    } = await callJson(c, "search_communes", { query: "nunoa" });
    expect(nunoa).toMatchObject({
      code: "13120",
      name: "Ñuñoa",
      id: "nunoa",
      region: "Metropolitana de Santiago",
    });
  });

  it("search_communes filters by region and limits (default 10)", async () => {
    const c = await connect();
    expect((await callJson(c, "search_communes", { query: "a" })).communes).toHaveLength(10);
    const { communes: rm } = await callJson(c, "search_communes", {
      query: "san",
      region: "RM",
      limit: 3,
    });
    expect(rm).toHaveLength(3);
    expect(rm.every((x: { regionCode: string }) => x.regionCode === "13")).toBe(true);
  });

  it("get_region by code, name or commune", async () => {
    const c = await connect();
    const nb = await callJson(c, "get_region", { region: "16" });
    expect(nb).toMatchObject({ found: true, id: "NB", name: "Ñuble", iso: "CL-NB" });
    expect(nb.provinces).toHaveLength(3);
    expect(nb.communes).toHaveLength(21);
    expect(await callJson(c, "get_region", { region: "Región del Biobío" })).toMatchObject({
      id: "BI",
    });
    expect(await callJson(c, "get_region", { region: "Valdivia" })).toMatchObject({ id: "LR" });
  });

  it("get_region lists valid regions when nothing matches", async () => {
    const c = await connect();
    const miss = await callJson(c, "get_region", { region: "Narnia" });
    expect(miss.found).toBe(false);
    expect(miss.regions).toHaveLength(16);
  });

  it("list_banks", async () => {
    const c = await connect();
    const { banks, accountTypes } = await callJson(c, "list_banks");
    expect(banks.find((b: { code: string }) => b.code === "012").shortName).toBe("BancoEstado");
    expect(accountTypes).toHaveLength(4);
  });
});

describe("get_indicators", () => {
  const body = {
    nombre: "Unidad de fomento (UF)",
    serie: [{ fecha: "2026-12-04T03:00:00.000Z", valor: 39643.59 }],
  };

  it("returns live values through the injected fetch", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(body)));
    const c = await connect({ fetch });
    const result = await callJson(c, "get_indicators", { codes: ["uf"], date: "2026-12-04" });
    expect(result).toEqual({
      values: {
        uf: { code: "uf", name: "Unidad de fomento (UF)", value: 39643.59, date: "2026-12-04" },
      },
    });
    expect(fetch).toHaveBeenCalledWith(
      "https://mindicador.cl/api/uf/04-12-2026",
      expect.anything(),
    );
  });

  it("fetches all four by default", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(body)));
    const c = await connect({ fetch });
    const result = await callJson(c, "get_indicators", { date: "2026-12-03" });
    expect(Object.keys(result.values)).toEqual(["uf", "utm", "dolar", "euro"]);
  });

  it("reports API failures as tool errors", async () => {
    const fetch = vi.fn(async () => new Response("down", { status: 503 }));
    const c = await connect({ fetch });
    const { isError, text } = await call(c, "get_indicators", {
      codes: ["dolar"],
      date: "2026-12-02",
    });
    expect(isError).toBe(true);
    expect(text).toContain("IndicatorError");
  });

  it("reports impossible dates as tool errors", async () => {
    const c = await connect({ fetch: vi.fn() });
    const { isError, text } = await call(c, "get_indicators", { date: "2026-02-30" });
    expect(isError).toBe(true);
    expect(text).toContain("RangeError");
  });
});

describe("format_date_chile", () => {
  it("formats in America/Santiago", async () => {
    const c = await connect();
    expect(await callJson(c, "format_date_chile", { date: "2026-12-05T02:30:00Z" })).toEqual({
      timeZone: "America/Santiago",
      isoDate: "2026-12-04",
      date: "4 de diciembre de 2026",
      time: "23:30",
      dateTime: "4 de diciembre de 2026, 23:30",
    });
  });

  it("accepts epoch milliseconds, styles and defaults to now", async () => {
    const c = await connect();
    const epoch = String(Date.parse("2026-12-04T17:05:00Z"));
    expect(await callJson(c, "format_date_chile", { date: epoch, style: "short" })).toMatchObject({
      date: "04-12-2026",
      dateTime: "04-12-2026 14:05",
    });
    const now = await callJson(c, "format_date_chile");
    expect(now.isoDate).toMatch(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/);
  });

  it("reports invalid dates as tool errors", async () => {
    const c = await connect();
    const { isError } = await call(c, "format_date_chile", { date: "yesterday-ish" });
    expect(isError).toBe(true);
  });
});

describe("regressions from the 1.0.0 end-to-end test", () => {
  it("rejects unknown arguments instead of ignoring them", async () => {
    const c = await connect({ fetch: vi.fn() });
    const indicators = await call(c, "get_indicators", { code: "dolar" });
    expect(indicators.isError).toBe(true);
    expect(indicators.text).toMatch(/code/);
    expect((await call(c, "list_banks", { query: "itau" })).isError).toBe(true);
  });

  it("marks every tool read-only and only get_indicators as open-world", async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.annotations?.openWorldHint).toBe(tool.name === "get_indicators");
    }
  });

  it("gives clients instructions", async () => {
    const c = await connect();
    expect(c.getInstructions()).toContain("America/Santiago");
  });

  it("get_indicators returns the values that answered and an error per failed code", async () => {
    const fetch = vi.fn(async (url: string | URL | Request) =>
      String(url).includes("/uf/")
        ? new Response(
            JSON.stringify({
              nombre: "Unidad de fomento (UF)",
              serie: [{ fecha: "2026-12-05T03:00:00.000Z", valor: 39650.1 }],
            }),
          )
        : new Response(JSON.stringify({ nombre: "Dólar observado", serie: [] })),
    );
    const c = await connect({ fetch });
    const result = await callJson(c, "get_indicators", {
      codes: ["uf", "dolar"],
      date: "2026-12-05",
    });
    expect(result.values.uf.value).toBe(39650.1);
    expect(result.values.dolar).toBeUndefined();
    expect(result.errors.dolar).toContain("IndicatorError");
  });

  it("search_communes reports an unknown region", async () => {
    const c = await connect();
    const { isError, text } = await call(c, "search_communes", { query: "san", region: "ZZ" });
    expect(isError).toBe(true);
    expect(text).toContain("ZZ");
  });

  it("get_region accepts numbers and roman numerals", async () => {
    const c = await connect();
    expect((await callJson(c, "get_region", { region: 16 })).name).toBe("Ñuble");
    expect((await callJson(c, "get_region", { region: "XVI" })).name).toBe("Ñuble");
  });

  it("format_date_chile keeps a date-only input on its calendar day", async () => {
    const c = await connect();
    const result = await callJson(c, "format_date_chile", { date: "2026-12-04", style: "short" });
    expect(result).toMatchObject({ isoDate: "2026-12-04", date: "04-12-2026", time: "00:00" });
  });

  it("validate_rut does not normalize text that is not a RUT", async () => {
    const c = await connect();
    expect(await callJson(c, "validate_rut", { rut: "hola" })).toEqual({
      valid: false,
      normalized: null,
      formatted: null,
    });
  });
});

describe("1.1.0", () => {
  it("every tool declares an output schema and returns matching structured content", async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    for (const tool of tools) expect(tool.outputSchema?.type).toBe("object");
    const result = await c.callTool({ name: "validate_rut", arguments: { rut: "12.345.678-5" } });
    const [first] = result.content as { text: string }[];
    expect(result.structuredContent).toEqual(JSON.parse(first?.text ?? ""));
  });

  it("rut_check_digit computes the verifier and the full RUT", async () => {
    const c = await connect();
    expect(await callJson(c, "rut_check_digit", { body: "12.345.678" })).toEqual({
      body: "12345678",
      checkDigit: "5",
      rut: "12.345.678-5",
    });
    expect((await callJson(c, "rut_check_digit", { body: 10000013 })).checkDigit).toBe("K");
    const { isError, text } = await call(c, "rut_check_digit", { body: "abc" });
    expect(isError).toBe(true);
    expect(text).toContain("Invalid RUT body");
  });

  it("IVA tools reject absurd amounts with a clear error instead of returning null", async () => {
    const c = await connect();
    const net = await call(c, "iva_from_net", { net: 1e308 });
    expect(net.isError).toBe(true);
    expect(net.text).toContain("at most 9007199254740991");
    expect((await call(c, "iva_from_gross", { gross: -1e308 })).text).toContain(
      "at least -9007199254740991",
    );
    expect((await callJson(c, "iva_from_net", { net: 1e15 })).gross).toBe(1.19e15);
    const overflow = await call(c, "iva_from_net", { net: Number.MAX_SAFE_INTEGER });
    expect(overflow.isError).toBe(true);
    expect(overflow.text).toContain("RangeError");
    expect((await callJson(c, "iva_from_gross", { gross: Number.MAX_SAFE_INTEGER })).gross).toBe(
      Number.MAX_SAFE_INTEGER,
    );
  });

  it("get_indicators uses the configured source and fallback", async () => {
    const fetch = vi.fn(async (url: string | URL | Request) =>
      String(url).includes("backup.test")
        ? new Response(
            JSON.stringify({
              nombre: "Unidad de fomento (UF)",
              serie: [{ fecha: "2026-12-05T03:00:00.000Z", valor: 39650.1 }],
            }),
          )
        : new Response("down", { status: 503 }),
    );
    const c = await connect({
      fetch,
      source: mindicadorSource({ baseUrl: "https://primary.test" }),
      fallback: mindicadorSource({ baseUrl: "https://backup.test" }),
    });
    const result = await callJson(c, "get_indicators", { codes: ["uf"], date: "2026-11-30" });
    expect(result.values.uf.value).toBe(39650.1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
