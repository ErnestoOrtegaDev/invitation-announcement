import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Revelación de Género | 22 de diciembre",
  description: "Acompáñanos a descubrir si nuestro bebé será niño o niña.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
