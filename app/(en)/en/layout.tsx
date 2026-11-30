import type { Metadata, Viewport } from "next";
import "../../globals.css";
import { buildRootMetadata, siteViewport } from "../../lib/site-metadata";

export const viewport: Viewport = siteViewport;
export const metadata: Metadata = buildRootMetadata("en");

export default function EnglishRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
