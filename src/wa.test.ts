import { describe, expect, it } from "vitest";
import { buildWaLink } from "./wa.js";

describe("buildWaLink", () => {
  it("builds a bare chat link from an E.164 Chilean mobile", () => {
    expect(buildWaLink("+56912345678")).toBe("https://wa.me/56912345678");
  });

  it("normalizes national and spaced shapes to the same link", () => {
    expect(buildWaLink("912345678")).toBe("https://wa.me/56912345678");
    expect(buildWaLink("+56 9 1234 5678")).toBe("https://wa.me/56912345678");
    expect(buildWaLink("56912345678")).toBe("https://wa.me/56912345678");
  });

  it("URL-encodes the prefilled message", () => {
    expect(buildWaLink("56912345678", "Hola Ana, ¿sigue disponible?")).toBe(
      "https://wa.me/56912345678?text=Hola%20Ana%2C%20%C2%BFsigue%20disponible%3F",
    );
  });

  it("prepends 569 to 8-digit legacy mobiles (legacy 8-digit numbers)", () => {
    expect(buildWaLink("12345678")).toBe("https://wa.me/56912345678");
  });

  it("passes non-Chilean international digits through", () => {
    expect(buildWaLink("+54 11 1234 5678")).toBe("https://wa.me/541112345678");
  });

  it("passes 56-prefixed non-mobile digit strings through (landlines and other services)", () => {
    expect(buildWaLink("56221234567")).toBe("https://wa.me/56221234567");
  });

  it("returns null when there is nothing to link to", () => {
    expect(buildWaLink("")).toBeNull();
    expect(buildWaLink(null)).toBeNull();
    expect(buildWaLink(undefined)).toBeNull();
    expect(buildWaLink("sin número")).toBeNull();
  });

  it("omits ?text= when no message is given or it is empty", () => {
    expect(buildWaLink("912345678", "")).toBe("https://wa.me/56912345678");
  });
});
