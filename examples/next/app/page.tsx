// Server Component: the UF is fetched on the server and cached with "use cache" (cacheComponents).
import { formatCLP } from "chile-kit/clp";
import { formatChileDate } from "chile-kit/date";
import { getIndicator } from "chile-kit/indicators";
import { cacheLife } from "next/cache";
import { CheckoutForm } from "./checkout-form";
import { CommuneSelect } from "./commune-select";
import { RutForm } from "./rut-form";

// Rendered at build time and refreshed hourly. The timeout and the catch keep a slow or
// unreachable mindicador.cl from failing or stalling `next build`.
async function Uf() {
  "use cache";
  cacheLife("hours");
  try {
    const uf = await getIndicator("uf", { timeoutMs: 5000 });
    return (
      <p>
        {formatCLP(uf.value)} · {formatChileDate(uf.date, "long")}
      </p>
    );
  } catch {
    return <p>UF not available right now.</p>;
  }
}

export default function Page() {
  return (
    <main>
      <h1>chile-kit + Next.js</h1>
      <section>
        <h2>UF</h2>
        <Uf />
      </section>
      <section>
        <h2>Checkout</h2>
        <CheckoutForm />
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
