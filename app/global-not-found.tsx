import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteChrome from "./components/SiteChrome";
import { siteViewport } from "./lib/site-metadata";

export const viewport: Viewport = siteViewport;

export const metadata: Metadata = {
  title: "404 · Local AI Club",
  description: "Page not found · 页面未找到",
};

export default function GlobalNotFound() {
  return (
    <html lang="zh-CN">
      <body>
        <SiteChrome lang="zh" view="home">
          <main className="section-page">
            <section className="section-hero" data-page-banner>
              <span>404 · NOT FOUND</span>
              <h1>页面未找到 · Page not found</h1>
              <p>该地址不存在或已移动。你可以从顶部导航返回中英文首页与六个核心栏目。</p>
            </section>
          </main>
        </SiteChrome>
      </body>
    </html>
  );
}
