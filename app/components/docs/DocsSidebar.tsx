"use client";

import { useEffect, useRef } from "react";
import type { DocsGroup } from "../../lib/docs-nav";
import { prefersReducedMotion } from "./useActiveHeading";

const STORAGE_KEY = "docs-nav-scroll";

export default function DocsSidebar({ groups, label }: { groups: DocsGroup[]; label: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;

    const sync = () => {
      const { scrollTop, scrollHeight, clientHeight } = list;
      list.toggleAttribute("data-more-above", scrollTop > 1);
      list.toggleAttribute("data-more-below", scrollTop + clientHeight < scrollHeight - 1);
    };

    // Restore the previous position, then make sure the current page is visible.
    const saved = Number(sessionStorage.getItem(STORAGE_KEY));
    if (Number.isFinite(saved)) list.scrollTop = saved;
    const current = list.querySelector<HTMLElement>("[aria-current='page']");
    if (current) {
      const box = list.getBoundingClientRect();
      const row = current.getBoundingClientRect();
      // Keep clear of the 40px / 56px edge fades.
      if (row.top < box.top + 40 || row.bottom > box.bottom - 56) {
        list.scrollTop += row.top - box.top - (list.clientHeight - row.height) / 2;
      }
    }
    sync();

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sync();
        sessionStorage.setItem(STORAGE_KEY, String(Math.round(list.scrollTop)));
      });
    };
    const observer = new ResizeObserver(sync);
    observer.observe(list);
    if (list.firstElementChild) observer.observe(list.firstElementChild);
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      list.removeEventListener("scroll", onScroll);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const list = scrollRef.current;
    if (!list) return;
    list.scrollBy({
      top: direction * list.clientHeight * 0.6,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <nav className="docs-nav" aria-label={label}>
      <div ref={scrollRef} className="docs-nav-scroll">
        <DocsPageList groups={groups} />
      </div>
      <button type="button" className="docs-nav-arrow" data-edge="up" tabIndex={-1} aria-hidden="true" onClick={() => page(-1)}>
        <span>↑</span>
      </button>
      <button type="button" className="docs-nav-arrow" data-edge="down" tabIndex={-1} aria-hidden="true" onClick={() => page(1)}>
        <span>↓</span>
      </button>
    </nav>
  );
}

export function DocsPageList({ groups, onPick }: { groups: DocsGroup[]; onPick?: () => void }) {
  return (
    <div className="docs-page-list">
      {groups.map((group) => (
        <section key={group.label}>
          <p className="docs-group-label">{group.label}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item.href}>
                <a href={item.href} aria-current={item.current ? "page" : undefined} onClick={onPick}>
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
