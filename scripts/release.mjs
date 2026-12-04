// Release steps that semantic-release runs through @semantic-release/exec (see .releaserc.json).
// Both packages always share one version.
//
//   node scripts/release.mjs version <x.y.z>  write the version into every manifest
//   node scripts/release.mjs pack             pack both packages and check the tarballs (CI runs this)
//   node scripts/release.mjs publish          pack both packages, publish to npm and GitHub Packages, then the
//                                             MCP Registry and JSR
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const MANIFESTS = ["package.json", "mcp/package.json", "jsr.json", "mcp/server.json"];
const PACKAGES = [".", "mcp"]; // core first: the MCP server depends on it

// shell on Windows only, where pnpm and npm are .cmd shims (releases run on Linux).
const run = (command, args, env = {}, cwd = ".") =>
  execFileSync(command, args, {
    stdio: "inherit",
    env: { ...process.env, ...env },
    cwd,
    shell: process.platform === "win32",
  });

function setVersion(version) {
  if (!/^\d+\.\d+\.\d+/.test(version)) throw new Error(`Invalid version: ${version}`);
  for (const file of MANIFESTS) {
    const text = readFileSync(file, "utf8");
    writeFileSync(file, text.replace(/"version": "[^"]*"/g, `"version": "${version}"`));
  }
}

/** Pack both packages (prepack builds them) and check what a consumer would install. */
function pack() {
  const out = mkdtempSync(join(tmpdir(), "chile-kit-release-"));
  const tarballs = PACKAGES.map((dir) => {
    run("pnpm", ["--dir", dir, "pack", "--pack-destination", out]);
    const { name, version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    return join(out, `${name.replace("@", "").replace("/", "-")}-${version}.tgz`);
  });
  // pnpm pack must turn `workspace:^` into a real range, or npm would publish an uninstallable MCP server.
  // Relative path: GNU tar reads "C:" in a Windows path as a remote host.
  const mcpManifest = execFileSync(
    "tar",
    ["-xzOf", basename(tarballs[1]), "package/package.json"],
    {
      encoding: "utf8",
      cwd: out,
    },
  );
  const range = JSON.parse(mcpManifest).dependencies["@gvelasquez760/chile-kit"];
  if (!/^\^\d/.test(range)) throw new Error(`MCP tarball depends on chile-kit "${range}"`);
  console.log(`Packed ${tarballs.join(" and ")}; MCP depends on chile-kit ${range}`);
  return tarballs;
}

function publish() {
  const tarballs = pack();

  // npm: trusted publishing (OIDC) from GitHub Actions, provenance included. No token.
  for (const tarball of tarballs)
    run("npm", ["publish", tarball, "--access", "public", "--provenance"]);

  // GitHub Packages, with the workflow's GITHUB_TOKEN.
  const github = { "npm_config_//npm.pkg.github.com/:_authToken": process.env.GITHUB_TOKEN ?? "" };
  for (const tarball of tarballs) {
    run("npm", ["publish", tarball, "--registry", "https://npm.pkg.github.com"], github);
  }

  // MCP Registry (GitHub OIDC): mcp/server.json. The registry checks that the npm version exists,
  // and a fresh npm release can take a few minutes to be visible, so retry for up to ~10 minutes.
  for (let attempt = 1; ; attempt += 1) {
    try {
      run("mcp-publisher", ["login", "github-oidc"], {}, "mcp"); // fresh short-lived token each try
      run("mcp-publisher", ["publish"], {}, "mcp");
      break;
    } catch (error) {
      if (attempt === 20) throw error;
      console.log(`MCP Registry rejected the publish (attempt ${attempt}); retrying in 30 s`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30_000);
    }
  }

  // JSR (OIDC) once the package is linked on jsr.io and the JSR_PUBLISH variable is "true".
  if (process.env.JSR_PUBLISH === "true") run("npx", ["-y", "jsr", "publish", "--allow-dirty"]);
}

const [command, version] = process.argv.slice(2);
if (command === "version") setVersion(version);
else if (command === "pack") pack();
else if (command === "publish") publish();
else throw new Error("Usage: node scripts/release.mjs version <x.y.z> | pack | publish");
