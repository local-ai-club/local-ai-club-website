import type { Metadata } from "next";
import SectionPageRoute from "../../components/SectionPageRoute";
import { isSection, SECTIONS } from "../../lib/i18n-routes";
import { buildPageMetadata } from "../../lib/site-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!isSection(section)) {
    return {};
  }

  return buildPageMetadata("zh", section);
}

export default async function ChineseSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return <SectionPageRoute lang="zh" section={section} />;
}
