import type { DocsLink } from "../../lib/docs-nav";
import { viewToPath, type Lang } from "../../lib/i18n-routes";
import { ISSUES_URL, type DocsCopy } from "./copy";

export default function ArticleEnd({
  lang,
  copy,
  prev,
  next,
}: {
  lang: Lang;
  copy: DocsCopy;
  prev: DocsLink;
  next?: DocsLink;
}) {
  return (
    <div className="docs-end">
      <aside className="docs-help" aria-labelledby="docs-help-title">
        <strong id="docs-help-title">{copy.helpTitle}</strong>
        <p>{copy.helpText}</p>
        <div className="docs-help-links">
          <a href={ISSUES_URL} target="_blank" rel="noreferrer">
            {copy.helpIssues} <span aria-hidden="true">↗</span>
          </a>
          <a href={viewToPath(lang, "community")}>
            {copy.helpCommunity} <span aria-hidden="true">→</span>
          </a>
        </div>
      </aside>
      <nav className="docs-pager" aria-label={copy.pager}>
        <a href={prev.href} rel="prev" data-dir="prev">
          <small>← {copy.prev}</small>
          <span>{prev.title}</span>
        </a>
        {next ? (
          <a href={next.href} rel="next" data-dir="next">
            <small>{copy.next} →</small>
            <span>{next.title}</span>
          </a>
        ) : null}
      </nav>
    </div>
  );
}
