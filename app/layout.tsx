import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Info Trust Engine",
    template: "%s | Info Trust Engine"
  },
  description:
    "Paste a Reddit link and inspect claims, reasoning quality, evidence gaps, and risk signals before you trust the discussion.",
  metadataBase: new URL("https://info-trust-engine.local"),
  openGraph: {
    title: "Info Trust Engine",
    description:
      "AI-assisted Reddit discussion analysis for claims, reasoning, evidence gaps, and risk signals.",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "Info Trust Engine",
    description:
      "Understand Reddit claims before you trust them. Built by Quainy."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
