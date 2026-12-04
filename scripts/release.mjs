// Release steps that semantic-release runs through @semantic-release/exec (see .releaserc.json).
// Both packages always share one version.
//
//   node scripts/release.mjs version <x.y.z>  write the version into every manifest
//   node scripts/release.mjs publish          pack both packages, publish to npm and GitHub Packages, then the
//                                             MCP Registry and JSR
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MANIFESTS = ["package.json", "mcp/package.json", "jsr.json", "mcp/server.json"];
const PACKAGES = [".", "mcp"]; // core first: the MCP server depends on it

const run = (command, args, env = {}, cwd = ".") =>
  execFileSync(command, args, { stdio: "inherit", env: { ...process.env, ...env }, cwd });

function setVersion(version) {
  if (!/^\d+\.\d+\.\d+/.test(version)) throw new Error(`Invalid version: ${version}`);
  for (const file of MANIFESTS) {
    const text = readFileSync(file, "utf8");
    writeFileSync(file, text.replace(/"version": "[^"]*"/g, `"version": "${version}"`));
  }
}

function publish() {
  const out = mkdtempSync(join(tmpdir(), "chile-kit-release-"));
  // pnpm pack builds (prepack) and turns `workspace:^` into a real range.
  for (const dir of PACKAGES) run("pnpm", ["--dir", dir, "pack", "--pack-destination", out]);
  const tarballs = PACKAGES.map((dir) => {
    const { name, version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    return join(out, `${name.replace("@", "").replace("/", "-")}-${version}.tgz`);
  });

  // npm: trusted publishing (OIDC) from GitHub Actions, provenance included. No token.
  for (const tarball of tarballs)
    run("npm", ["publish", tarball, "--access", "public", "--provenance"]);

  // GitHub Packages, with the workflow's GITHUB_TOKEN.
  const github = { "npm_config_//npm.pkg.github.com/:_authToken": process.env.GITHUB_TOKEN ?? "" };
  for (const tarball of tarballs) {
    run("npm", ["publish", tarball, "--registry", "https://npm.pkg.github.com"], github);
  }

  // MCP Registry (GitHub OIDC): mcp/server.json, after npm so the registry can verify the package.
  run("mcp-publisher", ["login", "github-oidc"], {}, "mcp");
  run("mcp-publisher", ["publish"], {}, "mcp");

  // JSR (OIDC) once the package is linked on jsr.io and the JSR_PUBLISH variable is "true".
  if (process.env.JSR_PUBLISH === "true") run("npx", ["-y", "jsr", "publish", "--allow-dirty"]);
}

const [command, version] = process.argv.slice(2);
if (command === "version") setVersion(version);
else if (command === "publish") publish();
else throw new Error("Usage: node scripts/release.mjs version <x.y.z> | publish");
