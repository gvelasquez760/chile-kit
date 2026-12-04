// Chilean economic indicators (UF, UTM, dólar observado, euro). Default source:
// the free, community-run mindicador.cl API, which republishes Banco Central de
// Chile and SII values with no SLA. `cmfSource` reads the official CMF API
// (free key); use it as the primary source or as a `fallback` in production.
//
// Zero dependencies and no Node-only APIs: uses the global `fetch`, so it runs
// in Node, browsers, Next.js Server Components, Route Handlers and the Edge
// runtime. Results go through a pluggable cache (default: in-memory TTL), and
// `fetchOptions` passes through to `fetch` (e.g. Next.js `next.revalidate`).

import { toChileISODate } from "./date.js";

/** Indicators this module fetches. */
export type IndicatorCode = "uf" | "utm" | "dolar" | "euro";

/** All supported indicator codes. */
export const INDICATOR_CODES: readonly IndicatorCode[] = ["uf", "utm", "dolar", "euro"];

/** One indicator value. */
export interface IndicatorValue {
  readonly code: IndicatorCode;
  /** Name as published, e.g. `"Unidad de fomento (UF)"`. */
  readonly name: string;
  /** Value in Chilean pesos: `39_643.59`. */
  readonly value: number;
  /** Date the value applies to, in Chile (`America/Santiago`): `"2026-12-04"`. */
  readonly date: string;
}

/**
 * Cache contract. Sync or async, so it can wrap a `Map`, Redis, KV,
 * `unstable_cache`… `get` returns `undefined` on a miss or an expired entry.
 */
export interface IndicatorCache {
  get(key: string): IndicatorValue | undefined | Promise<IndicatorValue | undefined>;
  set(key: string, value: IndicatorValue): void | Promise<void>;
}

/** Why a fetch failed. */
export type IndicatorErrorReason =
  /** The request could not be sent or the caller's signal aborted it (DNS, offline, CORS). */
  | "network"
  /** No complete answer (headers and body) within `timeoutMs`. */
  | "timeout"
  /** The API answered with a non-2xx status (see `status`). */
  | "http"
  /** The API answered 2xx with a body this module does not understand. */
  | "invalid-response"
  /** The API has no value for that indicator on that date (weekends, holidays, future dates). */
  | "not-found";

/** Error thrown by {@link getIndicator}. */
export class IndicatorError extends Error {
  override readonly name = "IndicatorError";
  readonly reason: IndicatorErrorReason;
  readonly code: IndicatorCode;
  /** HTTP status, when `reason` is `"http"`. */
  readonly status: number | undefined;

  constructor(
    reason: IndicatorErrorReason,
    code: IndicatorCode,
    message: string,
    options: { status?: number; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });
    this.reason = reason;
    this.code = code;
    this.status = options.status;
  }
}

/**
 * In-memory cache with a time-to-live. Entries expire `ttlMs` after they are
 * written. Default TTL: one hour (UF and dólar change once a day).
 */
export function createMemoryCache(ttlMs = 60 * 60 * 1000): IndicatorCache {
  const entries = new Map<string, { value: IndicatorValue; expiresAt: number }>();
  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (Date.now() >= entry.expiresAt) {
        entries.delete(key);
        return undefined;
      }
      return entry.value;
    },
    set(key, value) {
      entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
  };
}

/**
 * Where indicator values come from: a URL per request and a parser for the
 * JSON it returns. `parse` throws {@link IndicatorError} (`"not-found"`,
 * `"invalid-response"`) when the body has no usable value.
 */
export interface IndicatorSource {
  /** Short name for messages: `"mindicador"`, `"cmf"`. */
  readonly name: string;
  /** URL for one indicator; `date` is a validated `"YYYY-MM-DD"`, or undefined for the latest. */
  url(code: IndicatorCode, date: string | undefined): string;
  /** Map the parsed JSON body to a value. */
  parse(body: unknown, code: IndicatorCode, date: string | undefined): IndicatorValue;
}

/** Options for {@link getIndicator}. */
export interface GetIndicatorOptions {
  /** Value for a specific day, `"YYYY-MM-DD"`. Default: the latest published value. */
  readonly date?: string;
  /** Cache to use. Default: a process-wide in-memory cache (1 h TTL). Pass `null` to disable. */
  readonly cache?: IndicatorCache | null;
  /** Time limit for the whole request, headers and body, in milliseconds. Default `10_000`. */
  readonly timeoutMs?: number;
  /** Abort signal, combined with the timeout. */
  readonly signal?: AbortSignal;
  /**
   * Extra `fetch` options, passed through as-is. In Next.js:
   * `{ next: { revalidate: 3600 } }` or `{ cache: "force-cache" }`.
   */
  readonly fetchOptions?: RequestInit;
  /** `fetch` implementation. Default: the global `fetch`. */
  readonly fetch?: typeof fetch;
  /**
   * Base URL for the default mindicador source. Default `"https://mindicador.cl/api"`.
   * Ignored when `source` is set (pass it to `mindicadorSource({ baseUrl })` instead).
   */
  readonly baseUrl?: string;
  /** Source to ask first. Default: {@link mindicadorSource}. */
  readonly source?: IndicatorSource;
  /**
   * Sources to try, in order, when the previous one throws an {@link IndicatorError}
   * (down, timeout, bad answer or no value). Example: `cmfSource({ apiKey })`.
   */
  readonly fallback?: IndicatorSource | readonly IndicatorSource[];
}

let defaultCache: IndicatorCache | undefined;

interface Deadline {
  /** Aborts after the time limit or when the caller's signal aborts. */
  readonly signal: AbortSignal;
  /** Rejects when `signal` aborts: race it with any step, even one that ignores the signal. */
  readonly aborted: Promise<never>;
  /** True when the time limit (not the caller) aborted the request. */
  timedOut(): boolean;
  dispose(): void;
}

/** A deadline of `ms` combined with the caller's signal (no AbortSignal.any: not in every edge runtime). */
function deadline(ms: number, outer?: AbortSignal): Deadline {
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort(outer?.reason);
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(new Error(`Timed out after ${ms} ms`));
  }, ms);
  if (outer?.aborted) abort();
  else outer?.addEventListener("abort", abort, { once: true });
  const aborted = new Promise<never>((_resolve, reject) => {
    const fail = () => reject(controller.signal.reason);
    if (controller.signal.aborted) fail();
    else controller.signal.addEventListener("abort", fail, { once: true });
  });
  aborted.catch(() => undefined); // only observed through Promise.race
  return {
    signal: controller.signal,
    aborted,
    timedOut: () => timedOut,
    dispose: () => {
      clearTimeout(timer);
      outer?.removeEventListener("abort", abort);
    },
  };
}

/** Caller headers as a plain object, whatever shape they were given in. */
function headersOf(init: RequestInit | undefined): Record<string, string> {
  return init?.headers ? Object.fromEntries(new Headers(init.headers)) : {};
}

/** Throw a RangeError unless `date` is a real calendar day written `YYYY-MM-DD`. */
function checkDate(date: string): void {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new RangeError(`Invalid date "${date}": expected YYYY-MM-DD`);
  }
}

function notFound(code: IndicatorCode, source: string, date: string | undefined): IndicatorError {
  return new IndicatorError(
    "not-found",
    code,
    `${source} has no ${code} value for ${date ?? "the latest date"}`,
  );
}

/**
 * The community-run [mindicador.cl](https://mindicador.cl) API: free, no key,
 * no SLA. The default source.
 */
export function mindicadorSource(options: { readonly baseUrl?: string } = {}): IndicatorSource {
  const baseUrl = (options.baseUrl ?? "https://mindicador.cl/api").replace(/\/+$/, "");
  return {
    name: "mindicador",
    url(code, date) {
      if (date === undefined) return `${baseUrl}/${code}`;
      const [year, month, day] = date.split("-");
      return `${baseUrl}/${code}/${day}-${month}-${year}`;
    },
    parse(raw, code, date) {
      const body = raw as { nombre?: unknown; serie?: unknown } | null;
      if (!Array.isArray(body?.serie)) {
        throw new IndicatorError("invalid-response", code, `mindicador returned no "serie" array`);
      }
      const point = body.serie[0] as { fecha?: unknown; valor?: unknown } | undefined;
      if (!point) throw notFound(code, "mindicador", date);
      const instant = typeof point.fecha === "string" ? new Date(point.fecha) : undefined;
      if (typeof point.valor !== "number" || !instant || Number.isNaN(instant.getTime())) {
        throw new IndicatorError("invalid-response", code, "mindicador returned a malformed value");
      }
      return {
        code,
        name: typeof body.nombre === "string" ? body.nombre : code,
        value: point.valor,
        date: toChileISODate(instant),
      };
    },
  };
}

/** CMF resource path and response key per indicator. */
const CMF: Readonly<Record<IndicatorCode, { key: string; name: string }>> = {
  uf: { key: "UFs", name: "Unidad de fomento (UF)" },
  utm: { key: "UTMs", name: "Unidad Tributaria Mensual (UTM)" },
  dolar: { key: "Dolares", name: "Dólar observado" },
  euro: { key: "Euros", name: "Euro" },
};

/**
 * The official CMF API (`api.cmfchile.cl`, Comisión para el Mercado
 * Financiero). Needs a free key from https://api.cmfchile.cl; read it from
 * your environment, never commit it. The key travels in the query string, as
 * the API requires, and is masked in error messages.
 *
 * ```ts
 * const source = cmfSource({ apiKey: process.env.CMF_API_KEY ?? "" });
 * await getIndicator("uf", { source });                                   // CMF only
 * await getIndicator("uf", { fallback: source });                         // mindicador, then CMF
 * ```
 */
export function cmfSource(options: {
  readonly apiKey: string;
  readonly baseUrl?: string;
}): IndicatorSource {
  const baseUrl = (options.baseUrl ?? "https://api.cmfchile.cl/api-sbifv3/recursos_api").replace(
    /\/+$/,
    "",
  );
  const query = `apikey=${encodeURIComponent(options.apiKey)}&formato=json`;
  return {
    name: "cmf",
    url(code, date) {
      if (date === undefined) return `${baseUrl}/${code}?${query}`;
      const [year, month, day] = date.split("-");
      // UTM is monthly: the API serves it by year and month.
      const path = code === "utm" ? `${year}/${month}` : `${year}/${month}/dias/${day}`;
      return `${baseUrl}/${code}/${path}?${query}`;
    },
    parse(raw, code, date) {
      const list = (raw as Record<string, unknown> | null)?.[CMF[code].key];
      if (!Array.isArray(list)) {
        throw new IndicatorError("invalid-response", code, `CMF returned no "${CMF[code].key}"`);
      }
      const point = list.at(-1) as { Valor?: unknown; Fecha?: unknown } | undefined;
      if (!point) throw notFound(code, "CMF", date);
      // Values come es-CL formatted: "39.643,59".
      const value =
        typeof point.Valor === "string"
          ? Number(point.Valor.replace(/\./g, "").replace(",", "."))
          : Number.NaN;
      if (
        !Number.isFinite(value) ||
        typeof point.Fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(point.Fecha)
      ) {
        throw new IndicatorError("invalid-response", code, "CMF returned a malformed value");
      }
      return { code, name: CMF[code].name, value, date: point.Fecha };
    },
  };
}

/** The cache a call should use: the caller's, none (`null`), or the shared default. */
function cacheFor(options: GetIndicatorOptions): IndicatorCache | null {
  if (options.cache !== undefined) return options.cache;
  defaultCache ??= createMemoryCache();
  return defaultCache;
}

/** `url` with its API key hidden, for messages and cache keys. */
function masked(url: string): string {
  return url.replace(/([?&]apikey=)[^&]*/i, "$1***");
}

/** GET `url` and parse JSON, mapping every failure to an {@link IndicatorError}. */
async function requestJson(
  url: string,
  code: IndicatorCode,
  options: GetIndicatorOptions,
): Promise<unknown> {
  const shown = masked(url);
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const ms = options.timeoutMs ?? 10_000;
  const request = deadline(ms, options.signal);
  const aborted = (cause: unknown) =>
    request.timedOut()
      ? new IndicatorError("timeout", code, `${shown} did not answer within ${ms} ms`, { cause })
      : new IndicatorError("network", code, `Could not reach ${shown}`, { cause });
  try {
    let response: Response;
    try {
      response = await Promise.race([
        fetchImpl(url, {
          ...options.fetchOptions,
          headers: { accept: "application/json", ...headersOf(options.fetchOptions) },
          signal: request.signal,
        }),
        request.aborted,
      ]);
    } catch (cause) {
      throw aborted(cause);
    }
    if (!response.ok) {
      throw new IndicatorError("http", code, `${shown} answered HTTP ${response.status}`, {
        status: response.status,
      });
    }
    try {
      // The body counts against the deadline too: a server can send headers and then stall.
      return await Promise.race([response.json(), request.aborted]);
    } catch (cause) {
      if (request.signal.aborted) throw aborted(cause);
      throw new IndicatorError("invalid-response", code, `${shown} did not return JSON`, { cause });
    }
  } finally {
    request.dispose();
  }
}

/**
 * Fetch an indicator value in Chilean pesos.
 *
 * ```ts
 * const uf = await getIndicator("uf");                             // latest
 * const usd = await getIndicator("dolar", { date: "2026-12-01" }); // that day
 * uf.value; // 39643.59
 * ```
 *
 * Throws {@link IndicatorError} (`reason`: `"network"`, `"timeout"`, `"http"`,
 * `"invalid-response"`, `"not-found"`) and `RangeError` for an unknown
 * code or a malformed date. With a `fallback`, the error is the last source's.
 */
export async function getIndicator(
  code: IndicatorCode,
  options: GetIndicatorOptions = {},
): Promise<IndicatorValue> {
  if (!INDICATOR_CODES.includes(code)) throw new RangeError(`Unknown indicator "${code}"`);
  const { date } = options;
  if (date !== undefined) checkDate(date);
  const cache = cacheFor(options);
  const sources = [
    options.source ?? mindicadorSource({ baseUrl: options.baseUrl }),
    ...[options.fallback ?? []].flat(),
  ];
  // One entry per code, date and chain of sources: a value fetched from one
  // source (or base URL) is never served to a call that asked for another.
  const key = `${code}:${date ?? "latest"}:${sources.map((s) => masked(s.url(code, date))).join("|")}`;

  const cached = await cache?.get(key);
  if (cached) return cached;

  let failure: unknown;
  for (const source of sources) {
    try {
      const body = await requestJson(source.url(code, date), code, options);
      const value = source.parse(body, code, date);
      await cache?.set(key, value);
      return value;
    } catch (error) {
      // Only source failures move on to the fallback; a caller bug (TypeError…) surfaces.
      if (!(error instanceof IndicatorError)) throw error;
      failure = error;
    }
  }
  throw failure;
}

/**
 * Fetch several indicators in parallel (default: all four), keyed by code.
 *
 * ```ts
 * const { uf, dolar } = await getIndicators(["uf", "dolar"], { fetchOptions: { next: { revalidate: 3600 } } });
 * ```
 *
 * Rejects with the first {@link IndicatorError}; use {@link getIndicator} per
 * code with `Promise.allSettled` when partial results are fine.
 */
export async function getIndicators<C extends IndicatorCode = IndicatorCode>(
  codes: readonly C[] = INDICATOR_CODES as readonly C[],
  options: GetIndicatorOptions = {},
): Promise<Record<C, IndicatorValue>> {
  const values = await Promise.all(codes.map((code) => getIndicator(code, options)));
  return Object.fromEntries(values.map((value) => [value.code, value])) as Record<
    C,
    IndicatorValue
  >;
}
