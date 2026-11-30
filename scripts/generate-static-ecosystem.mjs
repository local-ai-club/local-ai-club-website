import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  articleToPath,
  SECTIONS,
  viewToPath,
} from "../app/lib/i18n-routes.ts";

const rootDir = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(rootDir, "public");

const rawSiteUrl =
  process.env.SITE_URL ?? process.env.CF_PAGES_URL ?? "https://local-ai.club";
const siteRoot = new URL(rawSiteUrl.endsWith("/") ? rawSiteUrl : `${rawSiteUrl}/`);

function toCanonicalUrl(pathname) {
  const clean = pathname === "/" ? "" : `${pathname.replace(/^\/+|\/+$/g, "")}/`;
  return new URL(clean, siteRoot).toString();
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function stripHtmlToKeywords(html) {
  return html
    .replace(/<pre[\s\S]*?<\/pre>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

const [articles, sections] = await Promise.all([
  readFile(path.join(rootDir, ".velite/articles.json"), "utf8").then(JSON.parse),
  readFile(path.join(rootDir, ".velite/sections.json"), "utf8").then(JSON.parse),
]);

const publishedArticles = articles.filter((item) => item.status === "published");

// 1. Build sitemap.xml with xhtml:link hreflang alternates
const views = ["home", ...SECTIONS];
const sitemapEntries = [];

for (const view of views) {
  const zhUrl = toCanonicalUrl(viewToPath("zh", view));
  const enUrl = toCanonicalUrl(viewToPath("en", view));
  for (const loc of [zhUrl, enUrl]) {
    sitemapEntries.push({ loc, zhUrl, enUrl, lastmod: null });
  }
}

const zhArticles = publishedArticles.filter((a) => a.lang === "zh");
for (const zhArticle of zhArticles) {
  const enArticle = publishedArticles.find(
    (a) => a.lang === "en" && a.section === zhArticle.section && a.slug === zhArticle.slug,
  );
  const zhUrl = toCanonicalUrl(articleToPath("zh", zhArticle.section, zhArticle.slug));
  const enUrl = enArticle
    ? toCanonicalUrl(articleToPath("en", enArticle.section, enArticle.slug))
    : null;
  const lastmod = (zhArticle.updatedAt ?? zhArticle.publishedAt).slice(0, 10);

  sitemapEntries.push({ loc: zhUrl, zhUrl, enUrl, lastmod });
  if (enUrl) {
    sitemapEntries.push({ loc: enUrl, zhUrl, enUrl, lastmod });
  }
}

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...sitemapEntries.map(({ loc, zhUrl, enUrl, lastmod }) => {
    const lines = [`  <url>`, `    <loc>${escapeXml(loc)}</loc>`];
    if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
    lines.push(
      `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeXml(zhUrl)}" />`,
    );
    if (enUrl) {
      lines.push(
        `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
      );
    }
    lines.push(`  </url>`);
    return lines.join("\n");
  }),
  "</urlset>",
  "",
].join("\n");

// 2. Build robots.txt
const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "",
  `Sitemap: ${new URL("sitemap.xml", siteRoot).toString()}`,
  "",
].join("\n");

// 3. Build bilingual RSS 2.0 feeds (/feed.xml and /en/feed.xml)
function buildRssFeed(lang) {
  const isEn = lang === "en";
  const feedPath = isEn ? "en/feed.xml" : "feed.xml";
  const channelTitle = isEn ? "Local AI Club · Articles" : "Local AI Club · 技术文章";
  const channelDesc = isEn
    ? "An open technical community for local, on-device, edge and private AI."
    : "面向本地、端侧、边缘与私有化 AI 的开放技术社区。";
  const channelLink = toCanonicalUrl(viewToPath(lang, "home"));
  const selfUrl = new URL(feedPath, siteRoot).toString();

  const items = publishedArticles
    .filter((a) => a.lang === lang)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(channelTitle)}</title>`,
    `    <link>${escapeXml(channelLink)}</link>`,
    `    <description>${escapeXml(channelDesc)}</description>`,
    `    <language>${isEn ? "en" : "zh-CN"}</language>`,
    `    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />`,
    ...items.map((article) => {
      const itemUrl = toCanonicalUrl(articleToPath(lang, article.section, article.slug));
      const pubDate = new Date(article.publishedAt).toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${escapeXml(itemUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(itemUrl)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(article.summary)}</description>`,
        ...article.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
        "    </item>",
      ].join("\n");
    }),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

// 4. Build per-language static search indexes (/search-index.zh.json & /search-index.en.json)
const sectionLabels = {
  zh: {
    learn: "学习",
    benchmarks: "评测",
    projects: "项目",
    agents: "企业 Agent",
    bounties: "悬赏",
    community: "社区",
  },
  en: {
    learn: "Learn",
    benchmarks: "Benchmarks",
    projects: "Projects",
    agents: "Enterprise Agents",
    bounties: "Bounties",
    community: "Community",
  },
};

function buildSearchIndex(lang) {
  const entries = [];

  for (const article of publishedArticles.filter((item) => item.lang === lang)) {
    entries.push({
      id: `article:${article.section}/${article.slug}`,
      kind: "article",
      section: sectionLabels[lang][article.section],
      title: article.title,
      summary: article.summary,
      tags: article.tags,
      keywords: stripHtmlToKeywords(article.body),
      href: articleToPath(lang, article.section, article.slug),
    });
  }

  for (const section of SECTIONS) {
    const catalog = sections.find((item) => item.section === section);
    if (!catalog) continue;

    entries.push({
      id: `section:${section}`,
      kind: "section",
      section: sectionLabels[lang][section],
      title: catalog.title[lang],
      summary: catalog.intro[lang],
      tags: catalog.filters[lang].slice(1),
      keywords: catalog.eyebrow,
      href: viewToPath(lang, section),
    });

    for (const card of catalog.cards) {
      if (card.slug && publishedArticles.some((a) => a.lang === lang && a.slug === card.slug)) {
        continue;
      }
      const baseHref = viewToPath(lang, section);
      entries.push({
        id: `card:${section}:${card.title.en}`,
        kind: "topic",
        section: sectionLabels[lang][section],
        title: card.title[lang],
        summary: card.text[lang],
        tags: [card.tag[lang]],
        keywords: card.meta[lang],
        href: card.slug
          ? articleToPath(lang, section, card.slug)
          : `${baseHref}?q=${encodeURIComponent(card.title[lang])}`,
      });
    }
  }

  return JSON.stringify(entries);
}

await mkdir(path.join(publicDir, "en"), { recursive: true });
await Promise.all([
  writeFile(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8"),
  writeFile(path.join(publicDir, "robots.txt"), robotsTxt, "utf8"),
  writeFile(path.join(publicDir, "feed.xml"), buildRssFeed("zh"), "utf8"),
  writeFile(path.join(publicDir, "en/feed.xml"), buildRssFeed("en"), "utf8"),
  writeFile(path.join(publicDir, "search-index.zh.json"), buildSearchIndex("zh"), "utf8"),
  writeFile(path.join(publicDir, "search-index.en.json"), buildSearchIndex("en"), "utf8"),
]);

console.log(
  `Generated sitemap.xml (${sitemapEntries.length} URLs), robots.txt, bilingual RSS feeds, and search indexes`,
);
