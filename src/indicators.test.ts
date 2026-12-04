import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createMemoryCache,
  getIndicator,
  getIndicators,
  type IndicatorCache,
  IndicatorError,
  type IndicatorValue,
} from "./indicators.js";

const UF_BODY = {
  version: "1.7.0",
  autor: "mindicador.cl",
  codigo: "uf",
  nombre: "Unidad de fomento (UF)",
  unidad_medida: "Pesos",
  serie: [
    { fecha: "2026-12-04T03:00:00.000Z", valor: 39643.59 },
    { fecha: "2026-12-03T03:00:00.000Z", valor: 39640.12 },
  ],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/** A fetch mock that answers every call with `body` and records the calls. */
function mockFetch(body: unknown = UF_BODY, status = 200) {
  return vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
    jsonResponse(body, status),
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("getIndicator", () => {
  it("fetches the latest value and maps it", async () => {
    const fetch = mockFetch();
    const uf = await getIndicator("uf", { fetch, cache: null });
    expect(uf).toEqual({
      code: "uf",
      name: "Unidad de fomento (UF)",
      value: 39643.59,
      date: "2026-12-04",
    });
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0]?.[0]).toBe("https://mindicador.cl/api/uf");
  });

  it("requests a specific date in mindicador's dd-mm-yyyy path format", async () => {
    const fetch = mockFetch({ ...UF_BODY, codigo: "dolar", nombre: "Dólar observado" });
    const usd = await getIndicator("dolar", { date: "2026-12-01", fetch, cache: null });
    expect(fetch.mock.calls[0]?.[0]).toBe("https://mindicador.cl/api/dolar/01-12-2026");
    expect(usd.code).toBe("dolar");
  });

  it("uses a custom base URL without a double slash", async () => {
    const fetch = mockFetch();
    await getIndicator("utm", { fetch, cache: null, baseUrl: "https://example.test/api/" });
    expect(fetch.mock.calls[0]?.[0]).toBe("https://example.test/api/utm");
  });

  it("passes fetchOptions through (Next.js revalidate, headers) and keeps its own signal", async () => {
    const fetch = mockFetch();
    const fetchOptions = {
      cache: "force-cache",
      headers: { "x-trace": "1" },
      next: { revalidate: 3600 },
    } as RequestInit;
    await getIndicator("uf", { fetch, cache: null, fetchOptions });
    const init = fetch.mock.calls[0]?.[1] as RequestInit & { next?: unknown };
    expect(init.cache).toBe("force-cache");
    expect(init.next).toEqual({ revalidate: 3600 });
    expect(init.headers).toEqual({ accept: "application/json", "x-trace": "1" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("falls back to the name of the code when the API omits it", async () => {
    const fetch = mockFetch({ serie: UF_BODY.serie });
    expect((await getIndicator("uf", { fetch, cache: null })).name).toBe("uf");
  });

  it("uses the global fetch by default", async () => {
    const fetch = mockFetch();
    vi.stubGlobal("fetch", fetch);
    await getIndicator("euro", { cache: null });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("rejects unknown codes and malformed dates before fetching", async () => {
    const fetch = mockFetch();
    // @ts-expect-error: runtime guard for untyped callers
    await expect(getIndicator("bitcoin", { fetch })).rejects.toThrow(RangeError);
    await expect(getIndicator("uf", { fetch, date: "04-12-2026" })).rejects.toThrow(RangeError);
    await expect(getIndicator("uf", { fetch, date: "2026-02-30" })).rejects.toThrow(RangeError);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("errors", () => {
  async function failure(promise: Promise<unknown>): Promise<IndicatorError> {
    const error = await promise.then(
      () => undefined,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(IndicatorError);
    return error as IndicatorError;
  }

  it("network: fetch throws", async () => {
    const cause = new TypeError("fetch failed");
    const fetch = vi.fn(async () => {
      throw cause;
    });
    const error = await failure(getIndicator("uf", { fetch, cache: null }));
    expect(error).toMatchObject({ name: "IndicatorError", reason: "network", code: "uf" });
    expect(error.cause).toBe(cause);
    expect(error.status).toBeUndefined();
  });

  it("http: non-2xx status", async () => {
    const error = await failure(
      getIndicator("uf", { fetch: mockFetch({ error: "boom" }, 503), cache: null }),
    );
    expect(error).toMatchObject({ reason: "http", status: 503 });
  });

  it("invalid-response: body is not JSON", async () => {
    const fetch = vi.fn(async () => new Response("<html>", { status: 200 }));
    const error = await failure(getIndicator("uf", { fetch, cache: null }));
    expect(error.reason).toBe("invalid-response");
  });

  it("invalid-response: no serie array", async () => {
    const error = await failure(getIndicator("uf", { fetch: mockFetch({}), cache: null }));
    expect(error.reason).toBe("invalid-response");
    const nullBody = await failure(getIndicator("uf", { fetch: mockFetch(null), cache: null }));
    expect(nullBody.reason).toBe("invalid-response");
  });

  it("invalid-response: malformed point", async () => {
    for (const point of [
      { fecha: "2026-12-04T03:00:00.000Z", valor: "39.643" },
      { fecha: 123, valor: 1 },
      { fecha: "yesterday", valor: 1 },
    ]) {
      const fetch = mockFetch({ serie: [point] });
      const error = await failure(getIndicator("uf", { fetch, cache: null }));
      expect(error.reason).toBe("invalid-response");
    }
  });

  it("not-found: empty serie (weekend, holiday, future date)", async () => {
    const fetch = mockFetch({ ...UF_BODY, serie: [] });
    const dated = await failure(getIndicator("dolar", { fetch, cache: null, date: "2026-12-05" }));
    expect(dated).toMatchObject({ reason: "not-found", code: "dolar" });
    expect(dated.message).toContain("2026-12-05");
    const latest = await failure(getIndicator("dolar", { fetch, cache: null }));
    expect(latest.message).toContain("latest");
  });
});

describe("timeouts and abort signals", () => {
  /** A fetch that only settles when its signal aborts (like the real one, it rejects at once if already aborted). */
  const hangingFetch = vi.fn(
    (_url: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        if (signal?.aborted) reject(signal.reason);
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );

  it("times out after timeoutMs with reason timeout", async () => {
    const error = await getIndicator("uf", {
      fetch: hangingFetch,
      cache: null,
      timeoutMs: 5,
    }).catch((e: unknown) => e);
    expect(error).toMatchObject({ name: "IndicatorError", reason: "timeout", code: "uf" });
    expect((error as IndicatorError).message).toContain("5 ms");
    expect((error as IndicatorError).cause).toBeInstanceOf(Error);
  });

  it("times out even when fetch ignores the signal", async () => {
    const deaf = vi.fn(() => new Promise<Response>(() => undefined));
    await expect(
      getIndicator("uf", { fetch: deaf, cache: null, timeoutMs: 5 }),
    ).rejects.toMatchObject({ reason: "timeout" });
  });

  it("times out when the headers arrive but the body stalls", async () => {
    const stalled = { ok: true, status: 200, json: () => new Promise(() => undefined) };
    const fetch = vi.fn(async () => stalled as unknown as Response);
    await expect(getIndicator("uf", { fetch, cache: null, timeoutMs: 5 })).rejects.toMatchObject({
      reason: "timeout",
    });
  });

  it("reports network when the caller aborts while the body is read", async () => {
    const controller = new AbortController();
    const stalled = { ok: true, status: 200, json: () => new Promise(() => undefined) };
    const fetch = vi.fn(async () => {
      queueMicrotask(() => controller.abort(new Error("user cancelled")));
      return stalled as unknown as Response;
    });
    await expect(
      getIndicator("uf", { fetch, cache: null, signal: controller.signal }),
    ).rejects.toMatchObject({ reason: "network" });
  });

  it("aborts when the caller's signal aborts", async () => {
    const controller = new AbortController();
    const pending = getIndicator("uf", {
      fetch: hangingFetch,
      cache: null,
      signal: controller.signal,
    });
    controller.abort(new Error("user cancelled"));
    await expect(pending).rejects.toMatchObject({ reason: "network" });
  });

  it("aborts immediately with an already-aborted signal", async () => {
    const signal = AbortSignal.abort(new Error("already"));
    await expect(
      getIndicator("uf", { fetch: hangingFetch, cache: null, signal }),
    ).rejects.toMatchObject({ reason: "network" });
  });

  it("completes normally with a caller signal that never aborts", async () => {
    const controller = new AbortController();
    const uf = await getIndicator("uf", {
      fetch: mockFetch(),
      cache: null,
      signal: controller.signal,
    });
    expect(uf.value).toBe(39643.59);
  });
});

describe("caching", () => {
  it("serves repeated calls from the cache", async () => {
    const fetch = mockFetch();
    const cache = createMemoryCache();
    await getIndicator("uf", { fetch, cache });
    await getIndicator("uf", { fetch, cache });
    expect(fetch).toHaveBeenCalledOnce();
    await getIndicator("uf", { fetch, cache, date: "2026-12-04" });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("uses a shared default cache when none is given", async () => {
    const fetch = mockFetch({ ...UF_BODY, codigo: "euro" });
    await getIndicator("euro", { fetch, date: "2026-11-02" });
    await getIndicator("euro", { fetch, date: "2026-11-02" });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("expires memory entries after the TTL", async () => {
    vi.useFakeTimers();
    const fetch = mockFetch();
    const cache = createMemoryCache(1_000);
    await getIndicator("uf", { fetch, cache });
    vi.advanceTimersByTime(999);
    await getIndicator("uf", { fetch, cache });
    expect(fetch).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1);
    await getIndicator("uf", { fetch, cache });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("works with an async cache", async () => {
    const store = new Map<string, IndicatorValue>();
    const cache: IndicatorCache = {
      get: async (key) => store.get(key),
      set: async (key, value) => {
        store.set(key, value);
      },
    };
    const fetch = mockFetch();
    await getIndicator("uf", { fetch, cache });
    expect(store.get("uf:latest:https://mindicador.cl/api/uf")?.value).toBe(39643.59);
    await getIndicator("uf", { fetch, cache });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("does not cache failures", async () => {
    const cache = createMemoryCache();
    await expect(getIndicator("uf", { fetch: mockFetch({}, 500), cache })).rejects.toThrow();
    const uf = await getIndicator("uf", { fetch: mockFetch(), cache });
    expect(uf.value).toBe(39643.59);
  });
});

describe("getIndicators", () => {
  it("fetches all four by default, keyed by code", async () => {
    const fetch = vi.fn(async (url: string | URL | Request) =>
      jsonResponse({ nombre: String(url), serie: UF_BODY.serie }),
    );
    const all = await getIndicators(undefined, { fetch, cache: null });
    expect(Object.keys(all)).toEqual(["uf", "utm", "dolar", "euro"]);
    expect(all.dolar.code).toBe("dolar");
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("fetches a subset", async () => {
    const both = await getIndicators(["uf", "dolar"], { fetch: mockFetch(), cache: null });
    expect(Object.keys(both)).toEqual(["uf", "dolar"]);
  });

  it("rejects with the first error", async () => {
    await expect(
      getIndicators(["uf"], { fetch: mockFetch({}, 404), cache: null }),
    ).rejects.toMatchObject({ reason: "http", status: 404 });
  });
});
