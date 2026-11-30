import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "../../../../components/ArticleView";
import { getArticle, getPublishedArticleParams } from "../../../../lib/articles";
import { isSection } from "../../../../lib/i18n-routes";
import { buildArticleMetadata } from "../../../../lib/site-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedArticleParams("en");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  const article = getArticle(section, slug, "en");
  if (!article) {
    return {};
  }

  return buildArticleMetadata(article);
}

export default async function EnglishArticlePage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  if (!isSection(section)) {
    notFound();
  }

  const article = getArticle(section, slug, "en");
  if (!article) {
    notFound();
  }

  return <ArticleView article={article} />;
}
