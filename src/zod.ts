// Zod schemas for Chilean form fields: `import { rutSchema } from "chile-kit/zod"`.
//
// zod is an optional peer dependency: only this subpath imports it, so the rest
// of chile-kit stays dependency-free. Each schema validates the raw input and
// outputs the canonical value you store (normalized RUT, E.164 phone, CUT code).
// Error messages are in Spanish, for forms shown to people in Chile; override
// them with zod's error customization if you need another language.
//
// Every export is marked pure, so a bundler keeps only the schemas you import
// (the region and commune schemas carry the communes dataset).

import { z } from "zod";
import { isValidChileanMobile, normalizeChileanPhone } from "./phone.js";
import { getCommune, getRegion } from "./regions.js";
import { isValidRut, normalizeRut } from "./rut.js";

/**
 * A RUT in any format, output as its canonical storage form:
 * `"12.345.678-k"` → `"12345678K"`. Rejects a wrong verifier digit.
 */
export const rutSchema = /* @__PURE__ */ z
  .string()
  .trim()
  .refine((value) => isValidRut(value), { message: "RUT inválido" })
  .transform((value) => normalizeRut(value) as string);

/**
 * A natural person's RUT: like {@link rutSchema}, plus a body of at least
 * 1.000.000, which rejects short typos that happen to pass modulo 11.
 */
export const personRutSchema = /* @__PURE__ */ z
  .string()
  .trim()
  .refine((value) => isValidRut(value, { minBody: 1_000_000 }), { message: "RUT inválido" })
  .transform((value) => normalizeRut(value) as string);

/**
 * A Chilean mobile number in any common format, output in E.164:
 * `"9 1234 5678"` → `"+56912345678"`. Landlines are rejected.
 */
export const phoneSchema = /* @__PURE__ */ z
  .string()
  .trim()
  .refine((value) => isValidChileanMobile(value), { message: "Celular chileno inválido" })
  .transform((value) => normalizeChileanPhone(value) as string);

/**
 * An amount of Chilean pesos: a whole, non-negative number within
 * `Number.MAX_SAFE_INTEGER`. Use `z.coerce.number().pipe(clpSchema)` for text inputs.
 */
export const clpSchema = /* @__PURE__ */ z
  .number({ message: "Monto inválido" })
  .int({ message: "El monto debe ser en pesos enteros" })
  .min(0, { message: "El monto no puede ser negativo" })
  .max(Number.MAX_SAFE_INTEGER, { message: "Monto demasiado grande" });

/**
 * A region by CUT code, id, ISO code or roman numeral (`"13"`, `"RM"`,
 * `"CL-RM"`, `"XIII"`), output as its two-digit CUT code: `"RM"` → `"13"`.
 */
export const regionCodeSchema = /* @__PURE__ */ z
  .string()
  .trim()
  .refine((value) => getRegion(value) !== undefined, { message: "Región inválida" })
  .transform((value) => (getRegion(value) as { code: string }).code);

/**
 * A commune by CUT code or slug (`"13120"`, `"nunoa"`), output as its
 * five-digit CUT code: `"nunoa"` → `"13120"`.
 */
export const communeCodeSchema = /* @__PURE__ */ z
  .string()
  .trim()
  .refine((value) => getCommune(value) !== undefined, { message: "Comuna inválida" })
  .transform((value) => (getCommune(value) as { code: string }).code);
