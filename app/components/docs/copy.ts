import type { Lang } from "../../lib/i18n-routes";

export type DocsCopy = {
  pages: string;
  outline: string;
  close: string;
  helpTitle: string;
  helpText: string;
  helpIssues: string;
  helpCommunity: string;
  pager: string;
  prev: string;
  next: string;
};

export const ISSUES_URL = "https://github.com/local-ai-club/local-ai-club-website/issues";

export const docsCopy: Record<Lang, DocsCopy> = {
  zh: {
    pages: "全部文章",
    outline: "本页内容",
    close: "关闭",
    helpTitle: "还需要帮助？",
    helpText: "如果这篇文章没有解决你的问题，可以通过下面的渠道告诉我们。",
    helpIssues: "在 GitHub 提交 Issue",
    helpCommunity: "前往社区",
    pager: "上一篇与下一篇",
    prev: "上一篇",
    next: "下一篇",
  },
  en: {
    pages: "All articles",
    outline: "On this page",
    close: "Close",
    helpTitle: "Still need help?",
    helpText: "If this article did not solve your problem, tell us through one of these channels.",
    helpIssues: "Open an issue on GitHub",
    helpCommunity: "Visit the community",
    pager: "Previous and next articles",
    prev: "Previous",
    next: "Next",
  },
};
