import { deviceMatrix, sections } from "../../.velite/index.js";
import { getDictionary } from "../i18n";
import type { AdvisorDictionary, SectionContentItem } from "../i18n/types";
import type { Lang, Section } from "./i18n-routes";

export function getLocalizedSection(section: Section, lang: Lang): SectionContentItem {
  const entry = sections.find((item) => item.section === section);
  if (!entry) {
    throw new Error(`Missing section catalog in content/sections/${section}.yaml`);
  }

  return {
    eyebrow: entry.eyebrow,
    title: entry.title[lang],
    intro: entry.intro[lang],
    filters: entry.filters[lang],
    cards: entry.cards.map((card) => ({
      accent: card.accent,
      slug: card.slug,
      labels: card.labels,
      tag: card.tag[lang],
      title: card.title[lang],
      text: card.text[lang],
      meta: card.meta[lang],
    })),
  };
}

function localizeStack(
  stack: (typeof deviceMatrix.stacks)[keyof typeof deviceMatrix.stacks],
  lang: Lang,
) {
  return {
    model: stack.model,
    engine: stack.engine,
    speed: stack.speed[lang],
    note: stack.note[lang],
  };
}

export function getLocalizedAdvisor(lang: Lang): AdvisorDictionary {
  const { advisorCopy } = getDictionary(lang);

  return {
    ...advisorCopy,
    platforms: deviceMatrix.platforms.map((item) => ({
      key: item.key,
      label: item.label[lang],
    })),
    memories: deviceMatrix.memories.map((item) => ({
      key: item.key,
      label: item.label[lang],
    })),
    purposes: deviceMatrix.purposes.map((item) => ({
      key: item.key,
      label: item.label[lang],
    })),
    stacks: {
      cpu: localizeStack(deviceMatrix.stacks.cpu, lang),
      nvidia64: localizeStack(deviceMatrix.stacks.nvidia64, lang),
      nvidiaDefault: localizeStack(deviceMatrix.stacks.nvidiaDefault, lang),
      apple16: localizeStack(deviceMatrix.stacks.apple16, lang),
      appleVision: localizeStack(deviceMatrix.stacks.appleVision, lang),
      appleDefault: localizeStack(deviceMatrix.stacks.appleDefault, lang),
    },
  };
}
