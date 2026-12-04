import type { ReactNode } from "react";

export const metadata = {
  title: "chile-kit + Next.js",
  description: "chile-kit in a Next.js 16 App Router app.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: 640,
          margin: "2rem auto",
          padding: "0 1rem",
        }}
      >
        {children}
      </body>
    </html>
  );
}
