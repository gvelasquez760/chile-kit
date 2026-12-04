import { defineConfig } from "tsup";

const modules = [
  "index",
  "banks",
  "clp",
  "date",
  "indicators",
  "iva",
  "name",
  "phone",
  "regions",
  "rut",
  "wa",
  "zod",
];

export default defineConfig({
  entry: Object.fromEntries(modules.map((name) => [name, `src/${name}.ts`])),
  format: ["esm"],
  dts: false, // TS 7 (tsgo) has no stable JS API yet; d.ts emitted via tsc -p tsconfig.build.json
  clean: true,
  sourcemap: false, // maps would reference ../src, which `files` does not ship
  target: "node22",
  external: ["zod"], // optional peer dependency, never bundled
});
