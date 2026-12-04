#!/usr/bin/env node
// Compares the bundled reference data with its official sources (run `pnpm build` first).
// Used by .github/workflows/data-check.yml once a month; it only reads public pages.
//
// - Banks: the CMF list of supervised banks (name and code) against BANKS.
// - Regions and communes: the version and status of Decreto 1115 (2018) at BCN, which
//   defines the CUT codes. A new version or a repeal means the codes need a review.
//
// Prints a Markdown report. Exit code 0 when nothing changed, 2 when something did
// (the workflow then opens an issue with the report), 1 when a source could not be read.
import { appendFileSync } from "node:fs";
import { BANKS } from "../dist/banks.js";

const CMF_BANKS_URL = "https://www.cmfchile.cl/portal/principal/623/w4-propertyvalue-29280.html";
const DECREE_URL = "https://www.bcn.cl/leychile/Consulta/obtxml?opt=7&idNorma=1123248";
/** What the bundled regions data was checked against. */
const DECREE_CHECKED = { fechaVersion: "2018-09-21", derogado: "no derogado" };

/** GET a page as text, retrying: both sites sometimes refuse a request (BCN answers a stray 401). */
async function read(url, attempts = 4) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "user-agent": "chile-kit data check (+https://github.com/gvelasquez760/chile-kit)",
        },
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`${url} answered HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10_000 * attempt));
    }
  }
}

const fold = (value) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** Pure diff of the CMF list against ours, so it can be read in the report. */
function diffBanks(official) {
  const lines = [];
  const ours = new Map(BANKS.map((bank) => [bank.code, bank]));
  for (const [code, name] of official) {
    const bank = ours.get(code);
    if (!bank) lines.push(`+ ${code} ${name} (listed by the CMF, missing here)`);
    else if (fold(bank.name) !== fold(name))
      lines.push(`~ ${code} "${bank.name}" → CMF: "${name}"`);
  }
  for (const bank of BANKS) {
    if (!official.has(bank.code))
      lines.push(`- ${bank.code} ${bank.name} (no longer listed by the CMF)`);
  }
  return lines;
}

const sections = [];
let changed = false;

const html = await read(CMF_BANKS_URL);
const official = new Map(
  [...html.matchAll(/<li>([^<]+?)\s*\(C(?:ó|&oacute;)digo SBIF:\s*(\d{2,3})/g)].map((m) => [
    m[2].padStart(3, "0"),
    m[1].replace(/\s+/g, " ").trim(),
  ]),
);
if (official.size < 10)
  throw new Error(
    `Parsed only ${official.size} banks from ${CMF_BANKS_URL}: the page changed shape`,
  );
const bankDiff = diffBanks(official);
if (bankDiff.length > 0) {
  changed = true;
  sections.push(
    `## Banks\n\nSource: ${CMF_BANKS_URL}\n\n\`\`\`diff\n${bankDiff.join("\n")}\n\`\`\``,
  );
}

const xml = await read(DECREE_URL);
const attr = (name) => new RegExp(`${name}="([^"]*)"`).exec(xml)?.[1];
const decree = { fechaVersion: attr("fechaVersion"), derogado: attr("derogado") };
if (!decree.fechaVersion)
  throw new Error(`No fechaVersion in ${DECREE_URL}: the API changed shape`);
if (
  decree.fechaVersion !== DECREE_CHECKED.fechaVersion ||
  decree.derogado !== DECREE_CHECKED.derogado
) {
  changed = true;
  sections.push(
    `## Regions and communes\n\nSource: ${DECREE_URL}\n\n\`\`\`diff\n- Decreto 1115 version ${DECREE_CHECKED.fechaVersion}, ${DECREE_CHECKED.derogado}\n+ Decreto 1115 version ${decree.fechaVersion}, ${decree.derogado}\n\`\`\`\n\nReview the CUT codes against the new version and update \`DECREE_CHECKED\` in scripts/check-data.mjs.`,
  );
}

const report = changed
  ? `The monthly check found differences between chile-kit's data and its official sources.\n\n${sections.join("\n\n")}\n\nShip a fix as a \`fix(data): …\` commit; semantic-release publishes it as a patch.`
  : `Banks (${official.size} at the CMF) and regions (Decreto 1115 version ${decree.fechaVersion}) match the bundled data.`;
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
process.exitCode = changed ? 2 : 0;
