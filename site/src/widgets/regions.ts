import {
  findRegion,
  getCommunesByRegion,
  getRegion,
  PROVINCES,
  REGIONS,
  searchCommunes,
} from "@gvelasquez760/chile-kit/regions";

/** The dataset in the shapes the community gist uses, plus chile-kit's own. */
function formats(): Record<string, unknown> {
  return {
    "chile-kit": {
      regions: REGIONS.map((r) => ({
        ...r,
        provinces: PROVINCES.filter((p) => p.regionCode === r.code).map((p) => ({
          code: p.code,
          name: p.name,
          communes: getCommunesByRegion(r.code)
            .filter((c) => c.provinceCode === p.code)
            .map(({ code, id, name }) => ({ code, id, name })),
        })),
      })),
    },
    slugs: {
      name: "Chile",
      regions: REGIONS.map((r) => ({
        name: r.name,
        romanNumber: r.romanNumber,
        number: String(Number(r.code)),
        id: r.id,
        communes: getCommunesByRegion(r.code).map(({ name, id }) => ({ name, id })),
      })),
    },
    simple: {
      regiones: REGIONS.map((r) => ({
        region: r.name,
        comunas: getCommunesByRegion(r.code).map((c) => c.name),
      })),
    },
  };
}

export default function regions(root: HTMLElement): void {
  root.classList.add("play");
  root.innerHTML = `
    <label for="q">Search communes (accents optional)</label>
    <div class="row">
      <input id="q" placeholder="nunoa, conce, san…" autocomplete="off">
      <select id="r" aria-label="Region"><option value="">All regions</option></select>
    </div>
    <p id="count" aria-live="polite"></p>
    <table><thead><tr><th>CUT</th><th>Commune</th><th>Slug</th><th>Region</th><th>ISO</th></tr></thead><tbody></tbody></table>
    <div class="row" style="margin-top:1rem">
      <select id="fmt" aria-label="JSON format">
        <option value="chile-kit">chile-kit (codes, ISO, provinces)</option>
        <option value="slugs">Slugs (community gist format)</option>
        <option value="simple">Simple (regiones / comunas)</option>
      </select>
      <button type="button" id="copy">Copy JSON</button>
      <button type="button" id="download">Download JSON</button>
    </div>`;
  const q = root.querySelector("#q") as HTMLInputElement;
  const r = root.querySelector("#r") as HTMLSelectElement;
  const count = root.querySelector("#count") as HTMLElement;
  const body = root.querySelector("tbody") as HTMLTableSectionElement;
  const fmt = root.querySelector("#fmt") as HTMLSelectElement;
  for (const region of REGIONS) r.add(new Option(region.name, region.code));

  const render = () => {
    const region = r.value || undefined;
    const list = q.value.trim()
      ? searchCommunes(q.value, { region })
      : region
        ? getCommunesByRegion(region)
        : getCommunesByRegion("RM");
    count.textContent =
      list.length === 0
        ? `No commune matches "${q.value.trim()}"${region ? " in this region" : ""}. Try fewer letters or All regions.`
        : q.value.trim() || region
          ? `${list.length} communes`
          : "Showing Región Metropolitana. Search or pick a region.";
    body.replaceChildren(
      ...list.map((c) => {
        const row = document.createElement("tr");
        const reg = getRegion(c.regionCode);
        for (const text of [c.code, c.name, c.id, reg?.name ?? "", reg?.iso ?? ""]) {
          row.insertCell().textContent = text;
        }
        return row;
      }),
    );
  };
  q.addEventListener("input", render);
  r.addEventListener("change", render);
  const fromUrl = new URLSearchParams(location.search).get("region");
  const initial = fromUrl ? (getRegion(fromUrl) ?? findRegion(fromUrl)) : undefined;
  if (initial) r.value = initial.code;
  render();

  const json = () => JSON.stringify(formats()[fmt.value], null, 2);
  (root.querySelector("#copy") as HTMLButtonElement).addEventListener("click", () => {
    void navigator.clipboard.writeText(json());
  });
  (root.querySelector("#download") as HTMLButtonElement).addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([json()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `chile-${fmt.value}.json`,
    });
    a.click();
    URL.revokeObjectURL(url);
  });
}
