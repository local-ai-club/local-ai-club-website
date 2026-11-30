import type { Metadata } from "next";
import SectionPageRoute from "../../../components/SectionPageRoute";
import { isSection, SECTIONS } from "../../../lib/i18n-routes";
import { buildPageMetadata } from "../../../lib/site-metadata";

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

  return buildPageMetadata("en", section);
}

export default async function EnglishSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return <SectionPageRoute lang="en" section={section} />;
}
