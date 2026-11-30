"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchModalCopy } from "../../i18n/types";
import type { Lang } from "../../lib/i18n-routes";

type SearchIndexItem = {
  id: string;
  kind: "article" | "section" | "topic";
  section: string;
  title: string;
  summary: string;
  tags: string[];
  keywords: string;
  href: string;
};

const indexCache = new Map<Lang, Promise<SearchIndexItem[]>>();

export function prefetchSearchIndex(lang: Lang): Promise<SearchIndexItem[]> {
  let cached = indexCache.get(lang);
  if (!cached) {
    cached = fetch(`/search-index.${lang}.json`)
      .then((res) => (res.ok ? (res.json() as Promise<SearchIndexItem[]>) : []))
      .catch(() => []);
    indexCache.set(lang, cached);
  }
  return cached;
}

function scoreEntry(entry: SearchIndexItem, terms: string[]): number {
  const title = entry.title.toLowerCase();
  const tags = `${entry.section} ${entry.tags.join(" ")}`.toLowerCase();
  const summary = entry.summary.toLowerCase();
  const keywords = entry.keywords.toLowerCase();

  let total = 0;
  for (const term of terms) {
    let matched = 0;
    if (title.includes(term)) matched += 4;
    if (tags.includes(term)) matched += 3;
    if (summary.includes(term)) matched += 2;
    if (keywords.includes(term)) matched += 1;
    if (matched === 0) return 0;
    total += matched;
  }
  return total + (entry.kind === "article" ? 1 : 0);
}

export default function GlobalSearchModal({
  lang,
  copy,
  onClose,
}: {
  lang: Lang;
  copy: SearchModalCopy;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const composingRef = useRef(false);

  const [items, setItems] = useState<SearchIndexItem[]>([]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    inputRef.current?.focus();
    void prefetchSearchIndex(lang).then((loaded) => {
      if (active) setItems(loaded);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) {
      return items.filter((item) => item.kind !== "topic").slice(0, 9);
    }
    return items
      .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((row) => row.entry);
  }, [items, query]);

  const safeActive = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    const el = listRef.current?.children[safeActive] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [safeActive]);

  function openResult(target: SearchIndexItem | undefined) {
    if (!target) return;
    onClose();
    router.push(target.href);
  }

  return (
    <div
      className="search-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="search-modal" role="dialog" aria-modal="true" aria-label={copy.dialogAria}>
        <div className="search-modal-head">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={copy.placeholder}
            aria-label={copy.dialogAria}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={() => {
              composingRef.current = false;
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (composingRef.current) return;
              if (event.key === "Escape") {
                event.preventDefault();
                if (query) {
                  setQuery("");
                  setActiveIndex(0);
                } else {
                  onClose();
                }
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                if (results.length > 0) setActiveIndex((safeActive + 1) % results.length);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                if (results.length > 0) {
                  setActiveIndex((safeActive - 1 + results.length) % results.length);
                }
              } else if (event.key === "Enter") {
                event.preventDefault();
                openResult(results[safeActive]);
              }
            }}
          />
          <button type="button" className="search-modal-esc" onClick={onClose}>
            {copy.closeLabel}
          </button>
        </div>

        <ul ref={listRef} className="search-modal-list" role="listbox">
          {results.map((item, idx) => (
            <li
              key={item.id}
              role="option"
              aria-selected={idx === safeActive}
              className={idx === safeActive ? "search-modal-item active" : "search-modal-item"}
              onMouseEnter={() => setActiveIndex(idx)}
            >
              <a
                href={item.href}
                onClick={(event) => {
                  event.preventDefault();
                  openResult(item);
                }}
              >
                <div className="search-modal-meta">
                  <span className={`search-kind ${item.kind}`}>{copy.kinds[item.kind]}</span>
                  <small>{item.section}</small>
                </div>
                <strong>{item.title}</strong>
                <p>{item.summary}</p>
              </a>
            </li>
          ))}
          {results.length === 0 ? <li className="search-modal-empty">{copy.empty}</li> : null}
        </ul>

        <div className="search-modal-foot">
          <span>{copy.hint}</span>
          <span>⌘K · /</span>
        </div>
      </div>
    </div>
  );
}
