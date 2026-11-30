"use client";

import { useEffect, useRef, useState } from "react";
import type { ChromeDictionary } from "../../i18n/types";
import { toggleLangPath, viewToPath, type Lang, type View } from "../../lib/i18n-routes";
import { BrandMark } from "../BrandMark";
import GlobalSearchModal, { prefetchSearchIndex } from "./GlobalSearchModal";

export default function SiteHeader({
  lang,
  view,
  langHref,
  chrome,
}: {
  lang: Lang;
  view: View;
  langHref?: string;
  chrome: ChromeDictionary;
}) {
  const headerRef = useRef<HTMLElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const isRootOfView = !langHref;

  useEffect(() => {
    const doc = headerRef.current?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMobileOpen(false);
        setSearchOpen((open) => !open);
        return;
      }

      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) {
        return;
      }

      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setMobileOpen(false);
        setSearchOpen(true);
      }
    };

    win.addEventListener("keydown", onKeyDown);
    return () => win.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header ref={headerRef} className="topbar">
        <a
          className="brand"
          href={viewToPath(lang, "home")}
          aria-label={chrome.brandAria}
          onClick={(event) => {
            if (view === "home" && isRootOfView) {
              event.preventDefault();
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <BrandMark />
          <span className="brand-copy">
            <strong>LOCAL AI</strong>
            <small>CLUB</small>
          </span>
        </a>
        <nav className={mobileOpen ? "main-nav open" : "main-nav"} aria-label={chrome.navAria}>
          {chrome.navItems.map((item) => (
            <a
              key={item.id}
              className={view === item.id ? "nav-item active" : "nav-item"}
              href={viewToPath(lang, item.id)}
              aria-current={view === item.id && isRootOfView ? "page" : undefined}
              onClick={(event) => {
                setMobileOpen(false);
                if (view === item.id && isRootOfView) {
                  event.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            >
              <span>{item.label}</span>
              <small>{item.sublabel}</small>
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            ref={searchBtnRef}
            type="button"
            className="search-icon"
            aria-label={chrome.search}
            title={chrome.search}
            onMouseEnter={() => void prefetchSearchIndex(lang)}
            onFocus={() => void prefetchSearchIndex(lang)}
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen(true);
            }}
          >
            <span aria-hidden="true">⌕</span>
          </button>
          <a className="lang-toggle" href={langHref ?? toggleLangPath(lang, view)} aria-label={chrome.toggleLangAria}>
            {chrome.toggleLangLabel}
          </a>
          <a className="join-button" href={viewToPath(lang, "community")}>
            {chrome.join} <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            className="menu-button"
            aria-label={mobileOpen ? chrome.menuClose : chrome.menuOpen}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span className="menu-glyph" aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </header>
      {searchOpen ? (
        <GlobalSearchModal
          lang={lang}
          copy={chrome.searchModal}
          onClose={() => {
            setSearchOpen(false);
            searchBtnRef.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}
