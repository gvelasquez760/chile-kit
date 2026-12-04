import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { BASE, PAGES, type Page, SITE_URL } from "./pages";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const KOFI = "https://ko-fi.com/gvelasquez760";
const REPO = "https://github.com/gvelasquez760/chile-kit";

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
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="icon" href="${BASE}logo.svg" type="image/svg+xml">`,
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

function header(page: Page): string {
  const links = PAGES.slice(1)
    .map((p) => {
      const current = p.slug === page.slug ? ' aria-current="page"' : "";
      return `<a href="${BASE}${p.slug}/"${current}>${p.nav}</a>`;
    })
    .join("");
  return `<header class="top">
      <a class="brand" href="${BASE}"><img src="${BASE}logo.svg" width="28" height="28" alt="">chile-kit</a>
      <nav aria-label="Modules">${links}</nav>
      <div class="top-actions">
        <a class="gh" href="${REPO}">GitHub</a>
        <a class="kofi" href="${KOFI}">☕ Support</a>
      </div>
    </header>`;
}

function footer(page: Page): string {
  const coffee = page.slug
    ? `<p class="coffee">Saved you time? <a href="${KOFI}">Buy me a coffee</a> ☕</p>`
    : "";
  return `${coffee}
    <footer>
      <p>MIT © Gary Velásquez · <a href="${REPO}">Source</a> · <a href="https://www.npmjs.com/package/@gvelasquez760/chile-kit">npm</a> · <a href="${BASE}llms.txt">llms.txt</a> · <a href="${KOFI}">Support on Ko-fi</a></p>
      <p>Regions data builds on <a href="https://github.com/juanbrujo/chile-regiones-comunas">juanbrujo/chile-regiones-comunas</a> (MIT) and its <a href="https://gist.github.com/juanbrujo/0fd2f4d126b3ce5a95a7dd1f28b3d8dd">community gist</a>; codes verified against Decreto 1115 (2018).</p>
    </footer>`;
}

/** Fills each page's <!--head-->, <!--header--> and <!--footer--> and emits sitemap.xml. */
function layout(): Plugin {
  return {
    name: "chile-kit-layout",
    transformIndexHtml(html, ctx) {
      const page = pageFor(ctx.path);
      return html
        .replace(/(href|src)="[/](?!chile-kit[/])/g, `$1="${BASE}`)
        .replace("<!--head-->", head(page))
        .replace("<!--header-->", header(page))
        .replace("<!--footer-->", footer(page));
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
        find: /^@gvelasquez760[/]chile-kit[/](.+)$/,
        replacement: `${here("../src/")}$1.ts`,
      },
      { find: /^@gvelasquez760[/]chile-kit$/, replacement: here("../src/index.ts") },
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
