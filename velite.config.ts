import { defineConfig, s } from "velite";
import { SECTIONS, type Lang, type Section } from "./app/lib/i18n-routes";
import { rehypeArticleChrome } from "./app/lib/rehype-article-chrome";

const SECTION_SET = new Set<string>(SECTIONS);
const LANGS = ["zh", "en"] as const;

function isSection(value: string): value is Section {
  return SECTION_SET.has(value);
}

function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

const biString = s.object({
  zh: s.string().min(1),
  en: s.string().min(1),
});

const advisorStackSchema = s.object({
  model: s.string().min(1),
  engine: s.string().min(1),
  speed: biString,
  note: biString,
});

export default defineConfig({
  root: "content",
  strict: true,
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    clean: true,
  },
  markdown: {
    rehypePlugins: [rehypeArticleChrome],
  },
  collections: {
    articles: {
      name: "Article",
      pattern: "articles/**/*.md",
      schema: s
        .object({
          title: s.string().max(120),
          summary: s.string().max(300),
          tags: s.array(s.string()).default([]),
          difficulty: s.enum(["beginner", "intermediate", "advanced"]),
          readTime: s.number().min(1),
          author: s.string(),
          publishedAt: s.isodate(),
          updatedAt: s.isodate().optional(),
          reproStatus: s.enum(["draft", "reproduced", "pending", "failed"]),
          version: s.string().optional(),
          license: s.string().optional(),
          status: s.enum(["draft", "published"]).default("published"),
          environment: s
            .object({
              os: s.string().optional(),
              engine: s.string().optional(),
              model: s.string().optional(),
            })
            .optional(),
          path: s.path({ removeIndex: false }),
          body: s.markdown(),
        })
        .transform((data) => {
          const segments = data.path.split("/").filter(Boolean);
          const file = segments.at(-1) ?? "";
          const slug = segments.at(-2) ?? "";
          const section = segments.at(-3) ?? "";
          const lang = file.split(".").at(-1) ?? "";

          if (!isSection(section) || !isLang(lang) || slug.length === 0) {
            throw new Error(
              `Article path must be articles/{section}/{slug}/index.{zh|en}: ${data.path}`,
            );
          }

          return {
            ...data,
            section,
            slug,
            lang,
          };
        }),
    },
    sections: {
      name: "SectionCatalog",
      pattern: "sections/*.yaml",
      schema: s
        .object({
          section: s.enum(SECTIONS),
          eyebrow: s.string().min(1),
          title: biString,
          intro: biString,
          filters: s.object({
            zh: s.array(s.string().min(1)).min(1),
            en: s.array(s.string().min(1)).min(1),
          }),
          cards: s
            .array(
              s.object({
                accent: s.enum(["green", "orange", "blue", "purple"]),
                slug: s.string().min(1).optional(),
                labels: s.array(s.string()).optional(),
                tag: biString,
                title: biString,
                text: biString,
                meta: biString,
              }),
            )
            .default([]),
        })
        .refine((data) => data.filters.zh.length === data.filters.en.length, {
          message: "Section filters must have the same count in zh and en",
        }),
    },
    deviceMatrix: {
      name: "DeviceMatrix",
      pattern: "advisor/device-matrix.yaml",
      single: true,
      schema: s.object({
        platforms: s.array(s.object({ key: s.string().min(1), label: biString })).min(1),
        memories: s.array(s.object({ key: s.string().min(1), label: biString })).min(1),
        purposes: s.array(s.object({ key: s.string().min(1), label: biString })).min(1),
        stacks: s.object({
          cpu: advisorStackSchema,
          nvidia64: advisorStackSchema,
          nvidiaDefault: advisorStackSchema,
          apple16: advisorStackSchema,
          appleVision: advisorStackSchema,
          appleDefault: advisorStackSchema,
        }),
      }),
    },
  },
});
