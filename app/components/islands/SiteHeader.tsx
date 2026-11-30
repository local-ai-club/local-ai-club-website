"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { ChromeDictionary } from "../../i18n/types";
import { toggleLangPath, viewToPath, type Lang, type View } from "../../lib/i18n-routes";
import { BrandMark } from "../BrandMark";
import GlobalSearchModal, { prefetchSearchIndex } from "./GlobalSearchModal";

const EXIT_MS = 120;

/**
 * The header belongs to the page until the banner has scrolled off, then
 * floats. data-float: "in" (entering), "keep" (floating, exit cancelled),
 * "out" (leaving); absent = part of the page.
 */
function useFloatingHeader(headerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const banner = document.querySelector<HTMLElement>("[data-page-banner]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let exitTimer = 0;

    const set = (state: "in" | "keep" | "out" | null) => {
      if (state) header.dataset.float = state;
      else delete header.dataset.float;
    };
    const update = () => {
      frame = 0;
      const past =
        window.scrollY > 0 &&
        (banner ? banner.getBoundingClientRect().bottom <= 0 : window.scrollY >= header.offsetHeight);
      const state = header.dataset.float;
      if (past) {
        if (!state) set("in");
        else if (state === "out") {
          window.clearTimeout(exitTimer);
          set("keep");
        }
      } else if (state && state !== "out") {
        if (reduce.matches) return set(null);
        set("out");
        exitTimer = window.setTimeout(() => set(null), EXIT_MS);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(exitTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headerRef]);
}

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

  useFloatingHeader(headerRef);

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
