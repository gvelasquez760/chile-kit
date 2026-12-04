"use client";

// Only this client component pulls the regions dataset into the browser bundle.
import { getCommunesByRegion, REGIONS } from "@gvelasquez760/chile-kit/regions";
import { useState } from "react";

export function CommuneSelect() {
  const [region, setRegion] = useState("13");
  const [commune, setCommune] = useState("");
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <select
        aria-label="Región"
        value={region}
        onChange={(event) => {
          setRegion(event.target.value);
          setCommune("");
        }}
      >
        {REGIONS.map((r) => (
          <option key={r.code} value={r.code}>
            {r.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Comuna"
        value={commune}
        onChange={(event) => setCommune(event.target.value)}
      >
        <option value="">Comuna…</option>
        {getCommunesByRegion(region).map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>
      {commune && <code>CUT {commune}</code>}
    </div>
  );
}
