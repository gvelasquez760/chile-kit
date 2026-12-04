import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/server.ts"],
  format: ["esm"],
  dts: false, // d.ts emitted via tsc -p tsconfig.build.json
  clean: true,
  target: "node22",
  // chile-kit, the MCP SDK and zod stay external: they are dependencies.
});
