// Chilean economic indicators (UF, UTM, dólar observado, euro) from the free
// mindicador.cl API, which republishes Banco Central de Chile and SII values.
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
  /** API base URL. Default `"https://mindicador.cl/api"`. */
  readonly baseUrl?: string;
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

/** `"2026-12-04"` → `"04-12-2026"` (mindicador's path format), validated. */
function toApiDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!match || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new RangeError(`Invalid date "${date}": expected YYYY-MM-DD`);
  }
  return `${match[3]}-${match[2]}-${match[1]}`;
}

interface ApiResponse {
  nombre?: unknown;
  serie?: unknown;
}

/** The cache a call should use: the caller's, none (`null`), or the shared default. */
function cacheFor(options: GetIndicatorOptions): IndicatorCache | null {
  if (options.cache !== undefined) return options.cache;
  defaultCache ??= createMemoryCache();
  return defaultCache;
}

/** GET `url` and parse JSON, mapping every failure to an {@link IndicatorError}. */
async function requestJson(
  url: string,
  code: IndicatorCode,
  options: GetIndicatorOptions,
): Promise<ApiResponse> {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const ms = options.timeoutMs ?? 10_000;
  const request = deadline(ms, options.signal);
  const aborted = (cause: unknown) =>
    request.timedOut()
      ? new IndicatorError("timeout", code, `${url} did not answer within ${ms} ms`, { cause })
      : new IndicatorError("network", code, `Could not reach ${url}`, { cause });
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
      throw new IndicatorError("http", code, `${url} answered HTTP ${response.status}`, {
        status: response.status,
      });
    }
    try {
      // The body counts against the deadline too: a server can send headers and then stall.
      return (await Promise.race([response.json(), request.aborted])) as ApiResponse;
    } catch (cause) {
      if (request.signal.aborted) throw aborted(cause);
      throw new IndicatorError("invalid-response", code, `${url} did not return JSON`, { cause });
    }
  } finally {
    request.dispose();
  }
}

/** Validate a mindicador body and map its newest point. */
function toValue(
  body: ApiResponse | null,
  code: IndicatorCode,
  url: string,
  date: string | undefined,
): IndicatorValue {
  if (!Array.isArray(body?.serie)) {
    throw new IndicatorError("invalid-response", code, `${url} returned no "serie" array`);
  }
  const point = body.serie[0] as { fecha?: unknown; valor?: unknown } | undefined;
  if (!point) {
    throw new IndicatorError(
      "not-found",
      code,
      `No ${code} value for ${date ?? "the latest date"}`,
    );
  }
  const instant = typeof point.fecha === "string" ? new Date(point.fecha) : undefined;
  if (typeof point.valor !== "number" || !instant || Number.isNaN(instant.getTime())) {
    throw new IndicatorError("invalid-response", code, `${url} returned a malformed value`);
  }
  return {
    code,
    name: typeof body.nombre === "string" ? body.nombre : code,
    value: point.valor,
    date: toChileISODate(instant),
  };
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
 * code or a malformed date.
 */
export async function getIndicator(
  code: IndicatorCode,
  options: GetIndicatorOptions = {},
): Promise<IndicatorValue> {
  if (!INDICATOR_CODES.includes(code)) throw new RangeError(`Unknown indicator "${code}"`);
  const apiDate = options.date === undefined ? undefined : toApiDate(options.date);
  const cache = cacheFor(options);
  const key = `${code}:${options.date ?? "latest"}`;

  const cached = await cache?.get(key);
  if (cached) return cached;

  const baseUrl = (options.baseUrl ?? "https://mindicador.cl/api").replace(/\/+$/, "");
  const url = apiDate ? `${baseUrl}/${code}/${apiDate}` : `${baseUrl}/${code}`;
  const value = toValue(await requestJson(url, code, options), code, url, options.date);
  await cache?.set(key, value);
  return value;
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
