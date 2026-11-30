import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SECTIONS } from "../app/lib/i18n-routes.ts";

const SECTION_SET = new Set(SECTIONS);
const KEBAB_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANG_SUFFIX = /(?:^|[-_])(?:zh|en|cn|zh-cn|en-us)$/i;

const SHARED_FIELDS = [
  "difficulty",
  "readTime",
  "author",
  "publishedAt",
  "updatedAt",
  "reproStatus",
  "version",
  "license",
  "status",
];

export function extractMarkdownStructure(markdownSource) {
  const withoutFrontmatter = markdownSource.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const codeFences = [];
  const fenceRegex = /^```([^\r\n]*)\r?\n([\s\S]*?)^```[ \t]*$/gm;

  for (const match of withoutFrontmatter.matchAll(fenceRegex)) {
    codeFences.push({
      lang: match[1].trim().toLowerCase(),
      code: match[2].replace(/\r\n/g, "\n").trim(),
    });
  }

  const prose = withoutFrontmatter.replace(fenceRegex, "");
  const headings = [...prose.matchAll(/^(#{1,6})\s+/gm)].map((match) => match[1].length);
  const unorderedItems = [...prose.matchAll(/^[ \t]*[-*+]\s+/gm)].length;
  const orderedNumbers = [...prose.matchAll(/^[ \t]*(\d+)\.\s+/gm)].map((match) =>
    Number.parseInt(match[1], 10),
  );
  const outboundUrls = [...prose.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1]);

  return {
    headings,
    unorderedItems,
    orderedNumbers,
    codeFences,
    outboundUrls,
  };
}

export async function validateContentContract({
  articlesRoot,
  compiledArticles,
  compiledSections,
}) {
  const errors = [];
  const sectionDirs = await readdir(articlesRoot, { withFileTypes: true }).catch(() => []);
  const discoveredPairs = [];

  for (const sectionEntry of sectionDirs) {
    if (sectionEntry.name.startsWith(".")) continue;
    if (!sectionEntry.isDirectory() || !SECTION_SET.has(sectionEntry.name)) {
      errors.push(`Invalid section directory under content/articles: "${sectionEntry.name}"`);
      continue;
    }

    const sectionPath = path.join(articlesRoot, sectionEntry.name);
    const slugDirs = await readdir(sectionPath, { withFileTypes: true });

    for (const slugEntry of slugDirs) {
      if (slugEntry.name.startsWith(".")) continue;
      const pairLabel = `${sectionEntry.name}/${slugEntry.name}`;
      if (!slugEntry.isDirectory()) {
        errors.push(`Unexpected file "${pairLabel}" (articles must be in {section}/{slug}/)`);
        continue;
      }

      if (!KEBAB_SLUG.test(slugEntry.name) || LANG_SUFFIX.test(slugEntry.name)) {
        errors.push(
          `Invalid article slug "${pairLabel}": must be English kebab-case without language suffixes`,
        );
      }

      const slugPath = path.join(sectionPath, slugEntry.name);
      const files = (await readdir(slugPath)).filter((name) => !name.startsWith(".")).sort();
      const expectedFiles = ["index.en.md", "index.zh.md"];

      if (JSON.stringify(files) !== JSON.stringify(expectedFiles)) {
        errors.push(
          `Article "${pairLabel}" must contain exactly index.zh.md and index.en.md (found: ${files.join(", ") || "none"})`,
        );
        continue;
      }

      discoveredPairs.push({
        section: sectionEntry.name,
        slug: slugEntry.name,
        zhPath: path.join(slugPath, "index.zh.md"),
        enPath: path.join(slugPath, "index.en.md"),
      });
    }
  }

  for (const pair of discoveredPairs) {
    const label = `${pair.section}/${pair.slug}`;
    const zhMeta = compiledArticles.find(
      (item) => item.section === pair.section && item.slug === pair.slug && item.lang === "zh",
    );
    const enMeta = compiledArticles.find(
      (item) => item.section === pair.section && item.slug === pair.slug && item.lang === "en",
    );

    if (!zhMeta || !enMeta) {
      errors.push(`Compiled Velite metadata missing for pair "${label}"`);
      continue;
    }

    for (const field of SHARED_FIELDS) {
      if (zhMeta[field] !== enMeta[field]) {
        errors.push(
          `[${label}] Shared frontmatter "${field}" mismatch: zh=${JSON.stringify(zhMeta[field])} vs en=${JSON.stringify(enMeta[field])}`,
        );
      }
    }

    if ((zhMeta.environment?.os ?? null) !== (enMeta.environment?.os ?? null)) {
      errors.push(`[${label}] Shared frontmatter "environment.os" mismatch`);
    }
    if ((zhMeta.environment?.engine ?? null) !== (enMeta.environment?.engine ?? null)) {
      errors.push(`[${label}] Shared frontmatter "environment.engine" mismatch`);
    }
    if (Boolean(zhMeta.environment?.model) !== Boolean(enMeta.environment?.model)) {
      errors.push(`[${label}] "environment.model" must be present in both languages or neither`);
    }
    if ((zhMeta.tags?.length ?? 0) !== (enMeta.tags?.length ?? 0)) {
      errors.push(
        `[${label}] "tags" count mismatch: zh=${zhMeta.tags?.length ?? 0} vs en=${enMeta.tags?.length ?? 0}`,
      );
    }

    const [zhRaw, enRaw] = await Promise.all([
      readFile(pair.zhPath, "utf8"),
      readFile(pair.enPath, "utf8"),
    ]);
    const zhStruct = extractMarkdownStructure(zhRaw);
    const enStruct = extractMarkdownStructure(enRaw);

    if (JSON.stringify(zhStruct.headings) !== JSON.stringify(enStruct.headings)) {
      errors.push(
        `[${label}] Heading outline mismatch: zh=[${zhStruct.headings.join(",")}] vs en=[${enStruct.headings.join(",")}]`,
      );
    }
    if (zhStruct.unorderedItems !== enStruct.unorderedItems) {
      errors.push(
        `[${label}] Unordered list item count mismatch: zh=${zhStruct.unorderedItems} vs en=${enStruct.unorderedItems}`,
      );
    }
    if (JSON.stringify(zhStruct.orderedNumbers) !== JSON.stringify(enStruct.orderedNumbers)) {
      errors.push(
        `[${label}] Ordered step sequence mismatch: zh=[${zhStruct.orderedNumbers.join(",")}] vs en=[${enStruct.orderedNumbers.join(",")}]`,
      );
    }
    if (JSON.stringify(zhStruct.codeFences) !== JSON.stringify(enStruct.codeFences)) {
      errors.push(
        `[${label}] Code blocks drifted between zh (${zhStruct.codeFences.length}) and en (${enStruct.codeFences.length})`,
      );
    }
    if (JSON.stringify(zhStruct.outboundUrls) !== JSON.stringify(enStruct.outboundUrls)) {
      errors.push(
        `[${label}] Outbound URLs drifted: zh=${JSON.stringify(zhStruct.outboundUrls)} vs en=${JSON.stringify(enStruct.outboundUrls)}`,
      );
    }
  }

  if (compiledSections) {
    const presentSections = new Set(compiledSections.map((item) => item.section));
    for (const section of SECTIONS) {
      if (!presentSections.has(section)) {
        errors.push(`Missing section catalog YAML for "${section}"`);
      }
    }
  }

  return { pairsChecked: discoveredPairs.length, errors };
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const rootDir = path.resolve(import.meta.dirname, "..");
  const [articlesJson, sectionsJson] = await Promise.all([
    readFile(path.join(rootDir, ".velite/articles.json"), "utf8").then(JSON.parse),
    readFile(path.join(rootDir, ".velite/sections.json"), "utf8").then(JSON.parse),
  ]);

  const { pairsChecked, errors } = await validateContentContract({
    articlesRoot: path.join(rootDir, "content/articles"),
    compiledArticles: articlesJson,
    compiledSections: sectionsJson,
  });

  if (errors.length > 0) {
    console.error("Content contract verification failed:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Content contract verified (${pairsChecked} bilingual article pairs, ${sectionsJson.length} section catalogs)`,
  );
}
