import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    name: "src/name.ts",
    index: "src/index.ts",
    rut: "src/rut.ts",
    clp: "src/clp.ts",
    phone: "src/phone.ts",
    wa: "src/wa.ts",
  },
  format: ["esm"],
  dts: false, // TS 7 (tsgo) has no stable JS API yet; d.ts emitted via tsc -p tsconfig.build.json
  clean: true,
  sourcemap: false, // maps referenced ../src, which files[] does not ship
  target: "node22",
});
