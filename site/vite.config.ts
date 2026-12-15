import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import {
  BASE,
  MCP_REGISTRY_URL,
  npmUrl,
  PACKAGES,
  PAGES,
  type PackageName,
  type Page,
  SITE_URL,
} from "./pages";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const KOFI = "https://ko-fi.com/gvelasquez760";
const REPO = "https://github.com/gvelasquez760/chile-kit";
const CUP =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 5h13a1 1 0 0 1 1 1v1h1.5A2.5 2.5 0 0 1 22 9.5v1A4.5 4.5 0 0 1 17.6 15 6 6 0 0 1 12 19H9a6 6 0 0 1-6-6V6a1 1 0 0 1 1-1Zm14 4v4a2.5 2.5 0 0 0 2-2.5v-1a.5.5 0 0 0-.5-.5H18Z"/><path fill="#fff" d="M10.5 9.2c.6-.6 1.6-.5 2 .3.4-.8 1.4-.9 2-.3.6.6.5 1.5-.1 2.1L12.5 13l-1.9-1.7c-.6-.6-.7-1.5-.1-2.1Z"/></svg>';

const NPM_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z"/></svg>';

const isPackage = (name: string): name is PackageName =>
  (PACKAGES as readonly string[]).includes(name);

/** Version and weekly-downloads badges for the core package, linking to npm. */
function npmBadges(): string {
  const [core] = PACKAGES;
  const href = npmUrl(core);
  return [
    `<a href="${href}"><img alt="npm version" src="https://img.shields.io/npm/v/${core}?color=0039a6" width="80" height="20"></a>`,
    `<a href="${href}"><img alt="npm weekly downloads" src="https://img.shields.io/npm/dw/${core}?color=0039a6" width="110" height="20"></a>`,
  ].join("\n    ");
}

/**
 * Resolves npm links from the package names in pages.ts:
 * - `href="npm:<name>"` becomes the package's npm URL (unknown names fail the build);
 * - `href="mcp-registry:"` becomes the MCP Registry entry;
 * - the package name in install commands inside <code> (npm install, pnpm add, npx -y…) is linked.
 */
function npmLinks(html: string): string {
  const names = [...PACKAGES].sort((a, b) => b.length - a.length).join("|");
  const install = new RegExp(
    `((?:npm install|npm i|pnpm add|yarn add|bun add|npx -y|npx) )(${names})(?![\\w/-])`,
    "g",
  );
  return html
    .replace(/href="npm:([^"]+)"/g, (_, name: string) => {
      if (!isPackage(name)) throw new Error(`Unknown npm package in link: "${name}"`);
      return `href="${npmUrl(name)}"`;
    })
    .replaceAll('href="mcp-registry:"', `href="${MCP_REGISTRY_URL}"`)
    .replace(/<code>[\s\S]*?<\/code>/g, (code) =>
      code.replace(
        install,
        (_, cmd: string, name: PackageName) =>
          `${cmd}<a class="pkg" href="${npmUrl(name)}">${name}</a>`,
      ),
    );
}

const escapeHtml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

function pageFor(htmlPath: string): Page {
  const slug = htmlPath
    .replace(/^[/]/, "")
    .replace(/(^|[/])index[.]html$/, "")
    .replace(/[/]$/, "");
  const page = PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`No metadata in pages.ts for "${htmlPath}"`);
  return page;
}

function head(page: Page): string {
  const url = `${SITE_URL}${page.slug ? `${page.slug}/` : ""}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: "chile-kit",
    description: PAGES[0]?.description,
    codeRepository: REPO,
    programmingLanguage: "TypeScript",
    runtimePlatform: "Node.js, browsers, Edge",
    license: "https://opensource.org/licenses/MIT",
    author: { "@type": "Person", name: "Gary Velásquez", url: "https://github.com/gvelasquez760" },
    url,
  };
  return [
    `<script>try{const t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch{}</script>`,
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    ...alternates(page),
    `<meta property="og:locale" content="${page.lang === "es" ? "es_CL" : "en_US"}">`,
    `<link rel="icon" href="${BASE}logo.svg" type="image/svg+xml">`,
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap">`,
    `<meta name="theme-color" content="#0039a6">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="chile-kit">`,
    `<meta property="og:title" content="${escapeHtml(page.title)}">`,
    `<meta property="og:description" content="${escapeHtml(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE_URL}og.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}">`,
    `<meta name="twitter:image" content="${SITE_URL}og.png">`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ].join("\n    ");
}

const urlFor = (slug: string) => `${SITE_URL}${slug ? `${slug}/` : ""}`;

/** hreflang links between a page and its translation (only for real equivalents). */
function alternates(page: Page): string[] {
  if (page.alternate === undefined) return [];
  const lang = page.lang ?? "en";
  const other = lang === "es" ? "en" : "es";
  const en = lang === "en" ? page.slug : page.alternate;
  return [
    `<link rel="alternate" hreflang="${lang}" href="${urlFor(page.slug)}">`,
    `<link rel="alternate" hreflang="${other}" href="${urlFor(page.alternate)}">`,
    `<link rel="alternate" hreflang="x-default" href="${urlFor(en)}">`,
  ];
}

/** The EN/ES switch: the translated page when there is one, else the other language's home. */
function languageSwitch(page: Page): string {
  const es = page.lang === "es";
  const target = page.alternate ?? (es ? "" : "es");
  const label = es ? "EN" : "ES";
  const title = es ? "Read in English" : "Leer en español";
  return `<a class="lang" href="${BASE}${target ? `${target}/` : ""}" hreflang="${es ? "en" : "es"}" lang="${es ? "en" : "es"}" title="${title}">${label}</a>`;
}

function header(page: Page): string {
  const lang = page.lang ?? "en";
  const links = PAGES.filter((p) => (p.lang ?? "en") === lang && p.slug !== "" && p.slug !== "es")
    .map((p) => {
      const current = p.slug === page.slug ? ' aria-current="page"' : "";
      return `<a href="${BASE}${p.slug}/"${current}>${p.nav}</a>`;
    })
    .join("");
  return `<header class="top">
      <a class="brand" href="${BASE}${lang === "es" ? "es/" : ""}"><img src="${BASE}logo.svg" width="28" height="28" alt="">chile-kit</a>
      <nav aria-label="${lang === "es" ? "Guías" : "Modules"}">${links}</nav>
      <div class="top-actions">
        ${languageSwitch(page)}
        <button class="theme" type="button" aria-label="Toggle dark mode"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button>
        <a class="icon-link" href="${REPO}" aria-label="chile-kit on GitHub"><svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></a>
        <a class="npm-link" href="${npmUrl(PACKAGES[0])}" aria-label="chile-kit on npm">${NPM_ICON}<span>npm</span></a>
        <a class="kofi" href="${KOFI}" aria-label="Support on Ko-fi">${CUP}<span>Support</span></a>
      </div>
    </header>`;
}

function footer(): string {
  return `<footer>
      <div class="support-card">
        <p><strong>chile-kit is free and MIT-licensed.</strong> If it saves you time, you can support its maintenance.</p>
        <a class="kofi" href="${KOFI}">${CUP}<span>Support on Ko-fi</span></a>
        <p class="author">Made by <a href="https://github.com/gvelasquez760">Gary Velásquez</a></p>
      </div>
      <p>MIT © Gary Velásquez · <a href="${REPO}">Source</a> · ${PACKAGES.map((name) => `<a href="${npmUrl(name)}">${name} on npm</a>`).join(" · ")} · <a href="${BASE}llms.txt">llms.txt</a> · <a href="${BASE}llms-full.txt">llms-full.txt</a></p>
      <p>Regions data builds on <a href="https://github.com/juanbrujo/chile-regiones-comunas">juanbrujo/chile-regiones-comunas</a> (MIT) and its <a href="https://gist.github.com/juanbrujo/0fd2f4d126b3ce5a95a7dd1f28b3d8dd">community gist</a>; codes verified against Decreto 1115 (2018).</p>
    </footer>`;
}

/** Fills each page's <!--head-->, <!--header--> and <!--footer--> and emits sitemap.xml. */
function layout(): Plugin {
  return {
    name: "chile-kit-layout",
    transformIndexHtml(html, ctx) {
      const page = pageFor(ctx.path);
      return npmLinks(html)
        .replace(/(href|src)="[/](?!chile-kit[/])/g, `$1="${BASE}`)
        .replace("<!--npm-badges-->", npmBadges())
        .replace("<!--head-->", head(page))
        .replace("<!--header-->", header(page))
        .replace("<!--footer-->", footer());
    },
    generateBundle() {
      const urls = PAGES.map(
        (p) => `  <url><loc>${SITE_URL}${p.slug ? `${p.slug}/` : ""}</loc></url>`,
      ).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      // llms-full.txt: the complete docs in one plain-text file for LLMs.
      const read = (path: string) => readFileSync(here(path), "utf8").trim();
      this.emitFile({
        type: "asset",
        fileName: "llms-full.txt",
        source: [read("public/llms.txt"), read("../README.md"), read("../mcp/README.md")].join(
          "\n\n---\n\n",
        ),
      });
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [layout()],
  resolve: {
    // Use the package straight from the repo source, so the docs always match the code.
    alias: [
      {
        find: /^chile-kit[/](.+)$/,
        replacement: `${here("../src/")}$1.ts`,
      },
      { find: /^chile-kit$/, replacement: here("../src/index.ts") },
    ],
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        PAGES.map((p) => [p.slug || "home", here(p.slug ? `${p.slug}/index.html` : "index.html")]),
      ),
    },
  },
});
