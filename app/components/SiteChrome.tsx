import type { ReactNode } from "react";
import { getDictionary } from "../i18n";
import { viewToPath, type Lang, type View } from "../lib/i18n-routes";
import { BrandMark } from "./BrandMark";
import SiteHeader from "./islands/SiteHeader";

export default function SiteChrome({
  lang,
  view,
  langHref,
  children,
}: {
  lang: Lang;
  view: View;
  langHref?: string;
  children: ReactNode;
}) {
  const { chrome } = getDictionary(lang);

  return (
    <div className="site-shell">
      <SiteHeader lang={lang} view={view} langHref={langHref} chrome={chrome} />
      {children}
      <footer className="footer">
        <div className="footer-brand">
          <BrandMark />
          <div>
            <strong>LOCAL AI CLUB</strong>
            <span>{chrome.footerTagline}</span>
          </div>
        </div>
        <div className="footer-links">
          {chrome.footerLinks.map((link) => (
            <a key={link.view} href={viewToPath(lang, link.view)}>
              {link.label}
            </a>
          ))}
          <a href={lang === "en" ? "/en/feed.xml" : "/feed.xml"}>RSS</a>
        </div>
        <p>
          {chrome.footerDisclaimer}
          <br />
          {chrome.footerCopyright}
        </p>
      </footer>
    </div>
  );
}
