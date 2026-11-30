import { getPublishedArticles, type ArticleRecord } from "./articles";
import { getDictionary } from "../i18n";
import { SECTIONS, articleToPath, viewToPath, type Lang } from "./i18n-routes";

export type DocsLink = { href: string; title: string; current?: boolean };
export type DocsGroup = { label: string; items: DocsLink[] };
export type OutlineHeading = { id: string; text: string; level: 2 | 3 };

/** Published articles in reading order: section order first, then publish date. */
function orderedArticles(lang: Lang): ArticleRecord[] {
  return getPublishedArticles(lang).sort(
    (a, b) =>
      SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) ||
      a.publishedAt.localeCompare(b.publishedAt) ||
      a.slug.localeCompare(b.slug),
  );
}

export function getDocsNav(article: ArticleRecord): {
  groups: DocsGroup[];
  prev: DocsLink;
  next?: DocsLink;
} {
  const lang = article.lang as Lang;
  const { chrome } = getDictionary(lang);
  const labelOf = (view: string) =>
    chrome.navItems.find((item) => item.id === view)?.label ?? view;
  const list = orderedArticles(lang);
  const toLink = (a: ArticleRecord): DocsLink => ({
    href: articleToPath(lang, a.section, a.slug),
    title: a.title,
    current: a.section === article.section && a.slug === article.slug,
  });

  const groups: DocsGroup[] = SECTIONS.map((section) => ({
    label: labelOf(section),
    items: list.filter((a) => a.section === section).map(toLink),
  })).filter((group) => group.items.length > 0);

  const index = list.findIndex((a) => a.section === article.section && a.slug === article.slug);
  const prev =
    index > 0 ? toLink(list[index - 1]) : { href: viewToPath(lang, "home"), title: labelOf("home") };
  const next = index >= 0 && index < list.length - 1 ? toLink(list[index + 1]) : undefined;

  return { groups, prev, next };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** h2/h3 with ids from the compiled article HTML; footnotes are excluded. */
export function extractOutline(html: string): OutlineHeading[] {
  const headings: OutlineHeading[] = [];
  for (const match of html.matchAll(/<h([23])\s[^>]*?id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const [, level, id, inner] = match;
    if (id === "footnote-label") continue;
    const text = inner
      .replace(/<[^>]+>/g, "")
      .replace(/&(#?\w+);/g, (entity, name: string) => ENTITIES[name] ?? entity)
      .trim();
    if (text) headings.push({ id, text, level: Number(level) as 2 | 3 });
  }
  return headings;
}
