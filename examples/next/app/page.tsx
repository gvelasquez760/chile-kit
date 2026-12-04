// Server Component: indicators are fetched on the server and cached by Next.js.
import { formatCLP } from "@gvelasquez760/chile-kit/clp";
import { formatChileDate } from "@gvelasquez760/chile-kit/date";
import { getIndicator } from "@gvelasquez760/chile-kit/indicators";
import { CommuneSelect } from "./commune-select";
import { RutForm } from "./rut-form";

export const revalidate = 3600;

async function ufToday() {
  try {
    return await getIndicator("uf", { fetchOptions: { next: { revalidate: 3600 } } });
  } catch {
    return null; // offline or API down: render the page anyway
  }
}

export default async function Page() {
  const uf = await ufToday();
  return (
    <main>
      <h1>chile-kit + Next.js</h1>
      <section>
        <h2>UF</h2>
        {uf ? (
          <p>
            {formatCLP(uf.value)} · {formatChileDate(`${uf.date}T12:00:00Z`, "long")}
          </p>
        ) : (
          <p>UF not available right now.</p>
        )}
      </section>
      <section>
        <h2>RUT</h2>
        <RutForm />
      </section>
      <section>
        <h2>Región y comuna</h2>
        <CommuneSelect />
      </section>
    </main>
  );
}
