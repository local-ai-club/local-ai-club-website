import type { View } from "../lib/i18n-routes";

export type Accent = "green" | "orange" | "blue" | "purple";

export type NavItem = {
  id: View;
  label: string;
  sublabel: string;
};

export type SearchModalCopy = {
  dialogAria: string;
  placeholder: string;
  closeLabel: string;
  empty: string;
  hint: string;
  kinds: {
    article: string;
    section: string;
    topic: string;
  };
};

export type ChromeDictionary = {
  brandAria: string;
  navAria: string;
  search: string;
  join: string;
  menuOpen: string;
  menuClose: string;
  toggleLangAria: string;
  toggleLangLabel: string;
  navItems: NavItem[];
  footerLinks: { label: string; view: View }[];
  footerTagline: string;
  footerDisclaimer: string;
  footerCopyright: string;
  searchModal: SearchModalCopy;
};

export type ChoiceOption = {
  key: string;
  label: string;
};

export type AdvisorStack = {
  model: string;
  engine: string;
  speed: string;
  note: string;
};

export type AdvisorCopy = {
  title: string;
  desc: string;
  note: string;
  platformLabel: string;
  memoryLabel: string;
  purposeLabel: string;
  generate: string;
  recMatch: string;
  recLabel: string;
  recEngine: string;
  recSpeed: string;
  recSuffix: string;
  recInstall: string;
  recBench: string;
};

export type AdvisorDictionary = AdvisorCopy & {
  platforms: ChoiceOption[];
  memories: ChoiceOption[];
  purposes: ChoiceOption[];
  stacks: {
    cpu: AdvisorStack;
    nvidia64: AdvisorStack;
    nvidiaDefault: AdvisorStack;
    apple16: AdvisorStack;
    appleVision: AdvisorStack;
    appleDefault: AdvisorStack;
  };
};

export type RadarFeature = {
  line1: string;
  line2: string;
  desc: string;
  cta: string;
};

export type HomeDictionary = {
  signalAria: string;
  heroH1: { before: string; em: string; after: string };
  heroDesc: string;
  matchDevice: string;
  startPath: string;
  stats: { value: string; label: string }[];
  radarTitle: string;
  radarAll: string;
  radar: [RadarFeature, RadarFeature, RadarFeature];
  rewardLabel: string;
  metricLabel: string;
  pathwaysTitle: { line1: string; line2: string };
  pathwaysDesc: string;
  pathways: { n: string; title: string; desc: string; target: View }[];
};

export type SectionCardItem = {
  tag: string;
  title: string;
  text: string;
  meta: string;
  accent: Accent;
  slug?: string;
  labels?: string[];
};

export type SectionContentItem = {
  eyebrow: string;
  title: string;
  intro: string;
  filters: string[];
  cards: SectionCardItem[];
};

export type ExplorerDictionary = {
  searchPlaceholder: string;
  empty: { title: string; desc: string; clear: string };
  cardOpenPrefix: string;
  cardOpenSuffix: string;
  cardSoon: string;
  cardRead: string;
  minuteUnit: string;
  difficulty: Record<"beginner" | "intermediate" | "advanced", string>;
  reproStatus: Record<"draft" | "reproduced" | "pending" | "failed", string>;
  aside: {
    label: string;
    titles: {
      bounties: string;
      projects: string;
      agents: string;
      default: string;
    };
    bodies: {
      bounties: string;
      agents: string;
      default: string;
    };
    cta: string;
    stat: string;
  };
};

export type SiteDictionary = {
  chrome: ChromeDictionary;
  home: HomeDictionary;
  advisorCopy: AdvisorCopy;
  explorer: ExplorerDictionary;
};
