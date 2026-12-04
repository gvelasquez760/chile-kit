// @gvelasquez760/chile-kit — Chilean formatting and validation toolkit.
// Barrel export; every module is also available as a subpath
// ("@gvelasquez760/chile-kit/rut", "/clp", "/phone", "/wa", "/name").

export { fmtClp, fmtNumber, formatCLP, formatNumber } from "./clp.js";
export { titleCaseName } from "./name.js";
export { formatChileanPhone, isValidChileanMobile, normalizeChileanPhone } from "./phone.js";
export { formatRut, isValidRut, normalizeRut } from "./rut.js";
export { buildWaLink } from "./wa.js";
