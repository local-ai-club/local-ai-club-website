import { notFound } from "next/navigation";
import { getDictionary } from "../i18n";
import type { Accent, ExplorerDictionary, SectionCardItem } from "../i18n/types";
import { getPublishedArticleList, type ArticleListItem } from "../lib/articles";
import { getLocalizedSection } from "../lib/catalog";
import { articleToPath, isSection, viewToPath, type Lang } from "../lib/i18n-routes";
import SiteChrome from "./SiteChrome";
import SectionExplorer from "./islands/SectionExplorer";

const accents: Accent[] = ["green", "orange", "blue", "purple"];

function articleToCard(
  article: ArticleListItem,
  explorer: ExplorerDictionary,
  accent: Accent,
): SectionCardItem {
  const difficultyLabel = explorer.difficulty[article.difficulty];
  return {
    tag: `${difficultyLabel} · ${article.readTime}${explorer.minuteUnit}`,
    title: article.title,
    text: article.summary,
    meta: `${explorer.reproStatus[article.reproStatus]} · ${article.publishedAt.slice(0, 10)}`,
    accent,
    slug: article.slug,
    labels: [...article.tags, difficultyLabel],
  };
}

export default function SectionPageRoute({
  lang,
  section,
}: {
  lang: Lang;
  section: string;
}) {
  if (!isSection(section)) {
    notFound();
  }

  const { explorer } = getDictionary(lang);
  const sectionContent = getLocalizedSection(section, lang);
  const articles = getPublishedArticleList(section, lang);

  const publishedCards = articles.map((article, index) =>
    articleToCard(article, explorer, accents[index % accents.length]),
  );
  const placeholderCards = sectionContent.cards.filter(
    (card) => !card.slug || !articles.some((article) => article.slug === card.slug),
  );
  const cards = [...publishedCards, ...placeholderCards];

  const asideTitle =
    section === "bounties"
      ? explorer.aside.titles.bounties
      : section === "projects"
        ? explorer.aside.titles.projects
        : section === "agents"
          ? explorer.aside.titles.agents
          : explorer.aside.titles.default;

  const asideBody =
    section === "bounties"
      ? explorer.aside.bodies.bounties
      : section === "agents"
        ? explorer.aside.bodies.agents
        : explorer.aside.bodies.default;

  const asideNode = (
    <aside className="section-aside">
      <span className="aside-label">{explorer.aside.label}</span>
      <h3>{asideTitle}</h3>
      <p>{asideBody}</p>
      <a href={articleToPath(lang, "community", "article-contribution-guide")}>
        {explorer.aside.cta}
      </a>
      <div className="aside-stat">
        <strong>100+</strong>
        <span>{explorer.aside.stat}</span>
      </div>
    </aside>
  );

  return (
    <SiteChrome lang={lang} view={section}>
      <main className="section-page">
        <section className="section-hero" data-page-banner>
          <span>{sectionContent.eyebrow}</span>
          <h1>{sectionContent.title}</h1>
          <p>{sectionContent.intro}</p>
        </section>
        <SectionExplorer
          filters={sectionContent.filters}
          cards={cards}
          sectionPathPrefix={viewToPath(lang, section)}
          explorer={explorer}
          aside={asideNode}
        />
      </main>
    </SiteChrome>
  );
}
