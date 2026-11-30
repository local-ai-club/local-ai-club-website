"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ExplorerDictionary, SectionCardItem } from "../../i18n/types";
import { replaceUrlParams, useUrlSearch } from "../../lib/url-state";

export default function SectionExplorer({
  filters,
  cards,
  sectionPathPrefix,
  explorer,
  aside,
}: {
  filters: string[];
  cards: SectionCardItem[];
  sectionPathPrefix: string;
  explorer: ExplorerDictionary;
  aside: ReactNode;
}) {
  const searchParams = useUrlSearch();
  const composingRef = useRef(false);
  const shakeTimerRef = useRef<number | undefined>(undefined);
  const [shakingCard, setShakingCard] = useState<string | null>(null);

  const rawFilter = Number.parseInt(searchParams.get("filter") ?? "0", 10);
  const filter = Number.isFinite(rawFilter) && rawFilter >= 0 && rawFilter < filters.length ? rawFilter : 0;
  const query = searchParams.get("q") ?? "";

  useEffect(() => {
    if (window.location.hash === "#section-search") {
      const input = document.getElementById("section-search") as HTMLInputElement | null;
      input?.focus();
    }
    return () => {
      if (shakeTimerRef.current !== undefined) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  function setFilter(next: number) {
    replaceUrlParams({ filter: next === 0 ? null : String(next) });
  }

  function setQuery(next: string) {
    replaceUrlParams({ q: next || null });
  }

  function triggerDisabledShake(cardKey: string) {
    setShakingCard(cardKey);
    if (shakeTimerRef.current !== undefined) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakingCard(null), 320);
  }

  const visibleCards = cards.filter((card) => {
    const q = query.trim().toLowerCase();
    const filterLabel = filters[filter] ?? "";
    const haystack = `${card.title} ${card.text} ${card.tag} ${card.labels?.join(" ") ?? ""}`.toLowerCase();
    const filterMatch =
      filter === 0 ||
      haystack.includes(filterLabel.toLowerCase()) ||
      (card.labels?.some((label) => label === filterLabel) ?? false);
    const queryMatch = !q || haystack.includes(q);
    return filterMatch && queryMatch;
  });

  return (
    <section className="explorer">
      <div className="explorer-bar">
        <div className="filters">
          {filters.map((item, index) => (
            <button
              type="button"
              key={item}
              className={filter === index ? "active" : ""}
              aria-pressed={filter === index}
              onClick={() => setFilter(index)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="section-search" htmlFor="section-search">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">{explorer.searchPlaceholder}</span>
          <input
            id="section-search"
            type="search"
            value={query}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={() => {
              composingRef.current = false;
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !composingRef.current && query) {
                event.preventDefault();
                setQuery("");
              }
            }}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={explorer.searchPlaceholder}
          />
          {query ? (
            <button
              type="button"
              className="section-search-clear"
              aria-label={explorer.empty.clear}
              onClick={() => setQuery("")}
            >
              ×
            </button>
          ) : null}
        </label>
      </div>
      <div className="content-layout">
        <div className="content-grid">
          {visibleCards.map((card, index) => {
            const cardKey = card.slug ?? card.title;
            const isShaking = shakingCard === cardKey;
            const body = (
              <>
                <div className="content-number">{String(index + 1).padStart(2, "0")}</div>
                <span>{card.tag}</span>
                <h2>{card.title}</h2>
                <p>{card.text}</p>
                <footer>
                  <small>{card.meta}</small>
                  {card.slug ? (
                    <span className="card-cta">
                      {explorer.cardRead} <i aria-hidden="true">↗</i>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="card-disabled-btn"
                      aria-disabled="true"
                      aria-label={`${explorer.cardOpenPrefix}${card.title}${explorer.cardOpenSuffix}`}
                      onClick={() => triggerDisabledShake(cardKey)}
                    >
                      {isShaking ? explorer.cardSoon : "↗"}
                    </button>
                  )}
                </footer>
              </>
            );
            return card.slug ? (
              <a className={`content-card ${card.accent}`} key={card.slug} href={`${sectionPathPrefix}/${card.slug}`}>
                {body}
              </a>
            ) : (
              <article
                className={`content-card ${card.accent}${isShaking ? " is-shaking" : ""}`}
                key={cardKey}
                onClick={(event) => {
                  if (!(event.target as HTMLElement).closest("button")) {
                    triggerDisabledShake(cardKey);
                  }
                }}
              >
                {body}
              </article>
            );
          })}
          {visibleCards.length === 0 && (
            <div className="empty-state">
              <strong>{explorer.empty.title}</strong>
              <span>{explorer.empty.desc}</span>
              <button
                type="button"
                onClick={() => {
                  setFilter(0);
                  setQuery("");
                }}
              >
                {explorer.empty.clear}
              </button>
            </div>
          )}
        </div>
        {aside}
      </div>
    </section>
  );
}
