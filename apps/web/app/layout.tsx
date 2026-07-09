import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RiskShield Model Board — Human Review Lab",
  description:
    "Live demo review board for analytical scores: thresholds, subgroups, explainability, risk register and human approval. No automated credit/risk decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
