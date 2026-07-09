import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RiskShield Model Board — Responsible Model Review",
  description:
    "Review board for analytical scores: performance, thresholds, subgroups, explainability, risk register and approval.",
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
