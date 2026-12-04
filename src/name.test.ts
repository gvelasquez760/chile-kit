import { describe, expect, it } from "vitest";
import { titleCaseName } from "./name.js";

describe("titleCaseName", () => {
  it("lowers ALL-CAPS registry names to title case", () => {
    expect(titleCaseName("MARÍA JOSÉ GONZÁLEZ MUÑOZ")).toBe("María José González Muñoz");
  });

  it("raises all-lowercase signup names", () => {
    expect(titleCaseName("ana pérez soto")).toBe("Ana Pérez Soto");
  });

  it("keeps already-pretty names byte-identical", () => {
    expect(titleCaseName("Bárbara López")).toBe("Bárbara López");
    expect(titleCaseName("Pedro Pablo Soto Rojas")).toBe("Pedro Pablo Soto Rojas");
  });

  it("lowercases connective particles mid-name", () => {
    expect(titleCaseName("maría de los ángeles pérez")).toBe("María de los Ángeles Pérez");
    expect(titleCaseName("JUAN DE LA CRUZ")).toBe("Juan de la Cruz");
    expect(titleCaseName("pedro DOS santos")).toBe("Pedro dos Santos");
  });

  it("capitalizes a particle in first position", () => {
    expect(titleCaseName("de la fuente ignacio")).toBe("De la Fuente Ignacio");
  });

  it("handles accents via es-CL locale casing", () => {
    expect(titleCaseName("ÁNGEL NÚÑEZ")).toBe("Ángel Núñez");
  });

  it("keeps apostrophe and hyphen compounds per-segment", () => {
    expect(titleCaseName("bernardo o'higgins")).toBe("Bernardo O'Higgins");
    expect(titleCaseName("maría-josé rojas")).toBe("María-José Rojas");
  });

  it("collapses messy whitespace", () => {
    expect(titleCaseName("  camila   fuentes araya ")).toBe("Camila Fuentes Araya");
  });

  it("returns empty string for empty/whitespace input", () => {
    expect(titleCaseName("")).toBe("");
    expect(titleCaseName("   ")).toBe("");
  });

  it("single word", () => {
    expect(titleCaseName("SOTO")).toBe("Soto");
  });
});

describe("titleCaseName — non-letter words", () => {
  it("keeps words without letters and empty compound segments as they are", () => {
    expect(titleCaseName("local 23-b")).toBe("Local 23-B");
    expect(titleCaseName("ana-")).toBe("Ana-");
    expect(titleCaseName("depto 1204")).toBe("Depto 1204");
  });
});

describe("titleCaseName — punctuation-led words", () => {
  it("capitalizes behind leading punctuation", () => {
    expect(titleCaseName("diego (tito)")).toBe("Diego (Tito)");
    expect(titleCaseName("DIEGO (TITO)")).toBe("Diego (Tito)");
  });
});

describe("titleCaseName — deliberate casing preserved", () => {
  it("keeps inner-caps words in mixed-case input", () => {
    expect(titleCaseName("Juan MacKenna")).toBe("Juan MacKenna");
    expect(titleCaseName("Tienda DeLuca")).toBe("Tienda DeLuca");
  });

  it("keeps acronyms next to cased words", () => {
    expect(titleCaseName("ABC Estética")).toBe("ABC Estética");
    expect(titleCaseName("Vendedor ABC")).toBe("Vendedor ABC");
  });

  it("lifts only the shapeless words in mixed-case input", () => {
    expect(titleCaseName("Ana pérez soto")).toBe("Ana Pérez Soto");
  });

  it("still fully normalizes uniform ALL-CAPS input", () => {
    expect(titleCaseName("JUAN DE LA CRUZ")).toBe("Juan de la Cruz");
  });
});
