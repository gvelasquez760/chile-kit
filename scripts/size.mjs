#!/usr/bin/env node
// Prints the raw and gzip size of every built entry point (run `pnpm build` first).
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const files = readdirSync("dist").filter((f) => f.endsWith(".js"));
let raw = 0;
let gz = 0;
for (const file of files.sort()) {
  const buf = readFileSync(`dist/${file}`);
  const zipped = gzipSync(buf, { level: 9 }).length;
  raw += buf.length;
  gz += zipped;
  console.log(
    `${file.padEnd(24)} ${String(buf.length).padStart(7)} B  ${String(zipped).padStart(6)} B gzip`,
  );
}
console.log(`${"total".padEnd(24)} ${String(raw).padStart(7)} B  ${String(gz).padStart(6)} B gzip`);
