import type { Metadata, Viewport } from "next";
import "../globals.css";
import { buildRootMetadata, siteViewport } from "../lib/site-metadata";

export const viewport: Viewport = siteViewport;
export const metadata: Metadata = buildRootMetadata("zh");

export default function ChineseRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
