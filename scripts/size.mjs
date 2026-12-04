#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
// Size and isolation check for every subpath export (run `pnpm build` first; CI runs it in verify).
//
// For each subpath, bundles `import * from "@gvelasquez760/chile-kit/<subpath>"` the way an app
// would (minified, tree-shaken, resolved through package.json "exports") and checks:
//   1. the gzip size stays under its budget;
//   2. it only pulls the modules it should: pure utilities never include the regions/banks data
//      or the network client, so importing /rut ships neither a commune list nor `fetch`;
//   3. a named import from the package root keeps only what it uses (`sideEffects: false`).
import { build } from "esbuild";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));

/** Gzip budget per subpath, in bytes (about 25% above the current size). */
const BUDGETS = {
  ".": 12_700,
  "./banks": 1_200,
  "./clp": 450,
  "./date": 1_200,
  "./indicators": 3_100,
  "./iva": 900,
  "./name": 520,
  "./phone": 320,
  "./regions": 6_500,
  "./rut": 660,
  "./wa": 350,
  "./zod": 6_800, // includes the communes, for the region and commune schemas
};

/** Markers that reveal a heavy dependency in minified output. */
const MARKERS = {
  communes: "Ñuñoa", // the 346-commune dataset
  banks: "Scotiabank", // the bank list
  network: "mindicador", // the indicators client
};

/** Which heavy parts each subpath may contain; everything else must stay out. */
const ALLOWED = {
  ".": ["communes", "banks", "network"],
  "./banks": ["banks"],
  "./indicators": ["network"],
  "./regions": ["communes"],
  "./zod": ["communes"],
};

async function bundle(contents) {
  const result = await build({
    stdin: { contents, resolveDir: process.cwd(), loader: "js" },
    bundle: true,
    minify: true,
    write: false,
    format: "esm",
    platform: "neutral",
    external: ["zod"], // optional peer: the app brings its own copy
    charset: "utf8", // keep "Ñuñoa" readable so the marker check can see it
    logLevel: "silent",
  });
  return result.outputFiles[0].text;
}

const name = pkg.name;
const failures = [];
const rows = [];
for (const subpath of Object.keys(pkg.exports).filter((key) => key !== "./package.json")) {
  const specifier = subpath === "." ? name : `${name}${subpath.slice(1)}`;
  const code = await bundle(`export * from "${specifier}";`);
  const gz = gzipSync(code, { level: 9 }).length;
  const budget = BUDGETS[subpath];
  const found = Object.keys(MARKERS).filter((key) => code.includes(MARKERS[key]));
  const extra = found.filter((key) => !(ALLOWED[subpath] ?? []).includes(key));
  rows.push(
    `${subpath.padEnd(14)} ${String(code.length).padStart(7)} B  ${String(gz).padStart(6)} B gzip  budget ${budget ?? "none"}`,
  );
  if (budget === undefined) failures.push(`${subpath}: no size budget in scripts/size.mjs`);
  else if (gz > budget) failures.push(`${subpath}: ${gz} B gzip is over its ${budget} B budget`);
  if (extra.length > 0) failures.push(`${subpath}: pulls in ${extra.join(", ")}`);
}

// The root bundle has everything: if a marker is missing there, the marker itself is broken.
const all = await bundle(`export * from "${name}";`);
for (const key of Object.keys(MARKERS)) {
  if (!all.includes(MARKERS[key]))
    failures.push(`marker "${MARKERS[key]}" (${key}) not found in the root bundle`);
}

// Tree-shaking inside /zod: the RUT schema alone must not carry the communes.
const rutOnly = await bundle(`import { rutSchema } from "${name}/zod"; console.log(rutSchema);`);
rows.push(`${"zod rutSchema".padEnd(14)} ${String(rutOnly.length).padStart(7)} B`);
if (rutOnly.includes(MARKERS.communes))
  failures.push("import { rutSchema } from /zod pulls in the communes");

// Tree-shaking through the root barrel: one RUT helper must not drag the datasets or fetch along.
const shaken = await bundle(
  `import { formatRut } from "${name}"; console.log(formatRut("123456785"));`,
);
const leaked = Object.keys(MARKERS).filter((key) => shaken.includes(MARKERS[key]));
rows.push(`${"root formatRut".padEnd(14)} ${String(shaken.length).padStart(7)} B`);
if (leaked.length > 0)
  failures.push(`import { formatRut } from the root pulls in ${leaked.join(", ")}`);

console.log(rows.join("\n"));
if (failures.length > 0) {
  console.error(`\nSize check failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("\nSize check passed: every subpath is within budget and isolated.");
