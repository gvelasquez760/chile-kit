import { describe, expect, it, vi } from "vitest";
import {
  cmfSource,
  getIndicator,
  IndicatorError,
  type IndicatorSource,
  mindicadorSource,
} from "./indicators.js";

const KEY = "test-key-not-real";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/** Answers each URL with the body of the first matching route; anything else is a 500. */
function routes(map: Record<string, unknown>) {
  return vi.fn(async (url: string | URL | Request) => {
    const match = Object.keys(map).find((part) => String(url).includes(part));
    return match ? jsonResponse(map[match]) : jsonResponse({ error: "down" }, 500);
  });
}

const MINDICADOR_UF = {
  nombre: "Unidad de fomento (UF)",
  serie: [{ fecha: "2026-12-04T03:00:00.000Z", valor: 39643.59 }],
};

describe("cmfSource", () => {
  it("builds the official API URLs, latest and by date (UTM by month)", () => {
    const cmf = cmfSource({ apiKey: KEY });
    expect(cmf.name).toBe("cmf");
    const q = `apikey=${KEY}&formato=json`;
    expect(cmf.url("uf", undefined)).toBe(
      `https://api.cmfchile.cl/api-sbifv3/recursos_api/uf?${q}`,
    );
    expect(cmf.url("dolar", "2026-12-01")).toBe(
      `https://api.cmfchile.cl/api-sbifv3/recursos_api/dolar/2026/12/dias/01?${q}`,
    );
    expect(cmf.url("utm", "2026-12-15")).toBe(
      `https://api.cmfchile.cl/api-sbifv3/recursos_api/utm/2026/12?${q}`,
    );
    expect(
      cmfSource({ apiKey: "a&b", baseUrl: "https://x.test/api/" }).url("euro", undefined),
    ).toBe("https://x.test/api/euro?apikey=a%26b&formato=json");
  });

  it("parses es-CL formatted values for every indicator", async () => {
    const fetch = routes({
      "/uf": { UFs: [{ Valor: "39.643,59", Fecha: "2026-12-04" }] },
      "/utm": { UTMs: [{ Valor: "69.751", Fecha: "2026-12-01" }] },
      "/dolar": { Dolares: [{ Valor: "948,12", Fecha: "2026-12-04" }] },
      "/euro": { Euros: [{ Valor: "1.021,30", Fecha: "2026-12-04" }] },
    });
    const source = cmfSource({ apiKey: KEY });
    const get = (code: "uf" | "utm" | "dolar" | "euro") =>
      getIndicator(code, { source, fetch, cache: null });
    expect(await get("uf")).toEqual({
      code: "uf",
      name: "Unidad de fomento (UF)",
      value: 39643.59,
      date: "2026-12-04",
    });
    expect((await get("utm")).value).toBe(69751);
    expect((await get("dolar")).value).toBe(948.12);
    expect((await get("euro")).name).toBe("Euro");
  });

  it("uses the last point when the API returns several", () => {
    const value = cmfSource({ apiKey: KEY }).parse(
      {
        UFs: [
          { Valor: "39.640,12", Fecha: "2026-12-03" },
          { Valor: "39.643,59", Fecha: "2026-12-04" },
        ],
      },
      "uf",
      undefined,
    );
    expect(value.date).toBe("2026-12-04");
  });

  it("rejects bodies it does not understand", () => {
    const cmf = cmfSource({ apiKey: KEY });
    const reason = (body: unknown) => {
      try {
        cmf.parse(body, "uf", "2026-12-05");
      } catch (error) {
        return (error as IndicatorError).reason;
      }
      return "parsed";
    };
    expect(reason(null)).toBe("invalid-response");
    expect(reason({ Dolares: [] })).toBe("invalid-response");
    expect(reason({ UFs: [] })).toBe("not-found");
    expect(reason({ UFs: [{ Valor: 39643.59, Fecha: "2026-12-04" }] })).toBe("invalid-response");
    expect(reason({ UFs: [{ Valor: "abc", Fecha: "2026-12-04" }] })).toBe("invalid-response");
    expect(reason({ UFs: [{ Valor: "1,5", Fecha: "04-12-2026" }] })).toBe("invalid-response");
  });

  it("masks the API key in error messages", async () => {
    const fetch = vi.fn(async () => jsonResponse({}, 401));
    const error = (await getIndicator("uf", {
      source: cmfSource({ apiKey: KEY }),
      fetch,
      cache: null,
    }).catch((e: unknown) => e)) as IndicatorError;
    expect(error).toBeInstanceOf(IndicatorError);
    expect(error.message).toContain("apikey=***");
    expect(error.message).not.toContain(KEY);
  });
});

describe("source and fallback", () => {
  it("defaults to mindicador and honours the legacy baseUrl", async () => {
    const fetch = routes({ "/uf": MINDICADOR_UF });
    await getIndicator("uf", { fetch, cache: null, baseUrl: "https://mirror.test/api/" });
    expect(fetch.mock.calls[0]?.[0]).toBe("https://mirror.test/api/uf");
    expect(mindicadorSource().url("uf", "2026-12-01")).toBe(
      "https://mindicador.cl/api/uf/01-12-2026",
    );
  });

  it("tries the fallback when the first source fails, and caches the answer", async () => {
    const fetch = routes({
      "api.cmfchile.cl": { UFs: [{ Valor: "39.643,59", Fecha: "2026-12-04" }] },
    });
    const cache = new Map();
    const value = await getIndicator("uf", {
      fetch,
      fallback: cmfSource({ apiKey: KEY }),
      cache: { get: (k) => cache.get(k), set: (k, v) => void cache.set(k, v) },
    });
    expect(value.value).toBe(39643.59);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(String(fetch.mock.calls[0]?.[0])).toContain("mindicador.cl");
    expect(
      cache.get(
        `uf:latest:https://mindicador.cl/api/uf|https://api.cmfchile.cl/api-sbifv3/recursos_api/uf?apikey=***&formato=json`,
      ),
    ).toEqual(value);
  });

  it("accepts a list of fallbacks and throws the last error when all fail", async () => {
    const fetch = routes({});
    const error = (await getIndicator("uf", {
      fetch,
      cache: null,
      fallback: [cmfSource({ apiKey: KEY }), mindicadorSource({ baseUrl: "https://mirror.test" })],
    }).catch((e: unknown) => e)) as IndicatorError;
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(error.reason).toBe("http");
    expect(error.message).toContain("mirror.test");
  });

  it("moves on after a not-found answer too", async () => {
    const fetch = routes({
      "mindicador.cl": { nombre: "Dólar observado", serie: [] },
      "api.cmfchile.cl": { Dolares: [{ Valor: "948,12", Fecha: "2026-12-04" }] },
    });
    const value = await getIndicator("dolar", {
      fetch,
      cache: null,
      fallback: cmfSource({ apiKey: KEY }),
    });
    expect(value.value).toBe(948.12);
  });

  it("does not hide a bug in a custom source behind the fallback", async () => {
    const broken: IndicatorSource = {
      name: "broken",
      url: () => "https://broken.test",
      parse: () => {
        throw new TypeError("bug");
      },
    };
    const fetch = routes({ "broken.test": {} });
    await expect(
      getIndicator("uf", {
        source: broken,
        fallback: cmfSource({ apiKey: KEY }),
        fetch,
        cache: null,
      }),
    ).rejects.toThrow(TypeError);
    expect(fetch).toHaveBeenCalledOnce();
  });
});

describe("cache keys", () => {
  it("never serves one source's value to a call that asked for another", async () => {
    const fetch = vi.fn(async (url: string | URL | Request) =>
      jsonResponse({
        nombre: "Unidad de fomento (UF)",
        serie: [
          {
            fecha: "2026-12-04T03:00:00.000Z",
            valor: String(url).includes("mirror.test") ? 1 : 39643.59,
          },
        ],
      }),
    );
    const store = new Map();
    const cache = {
      get: (k: string) => store.get(k),
      set: (k: string, v: unknown) => void store.set(k, v),
    };
    const official = await getIndicator("uf", { fetch, cache });
    const mirror = await getIndicator("uf", { fetch, cache, baseUrl: "https://mirror.test" });
    const viaSource = await getIndicator("uf", {
      fetch,
      cache,
      source: mindicadorSource({ baseUrl: "https://mirror.test" }),
    });
    expect(official.value).toBe(39643.59);
    expect(mirror.value).toBe(1);
    expect(viaSource).toBe(mirror); // same source, served from the cache
    expect(fetch).toHaveBeenCalledTimes(2);
    expect([...store.keys()].every((key) => !key.includes(KEY))).toBe(true);
  });
});
