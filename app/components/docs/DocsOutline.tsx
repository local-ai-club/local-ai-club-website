"use client";

import type { MouseEvent } from "react";
import type { OutlineHeading } from "../../lib/docs-nav";
import { prefersReducedMotion, useActiveHeading } from "./useActiveHeading";

export default function DocsOutline({ headings, label }: { headings: OutlineHeading[]; label: string }) {
  const active = useActiveHeading(headings.map((h) => h.id));
  if (headings.length === 0) return null;

  return (
    <nav className="docs-outline" aria-label={label}>
      <p className="docs-group-label">{label}</p>
      <OutlineList headings={headings} active={active} />
    </nav>
  );
}

export function OutlineList({
  headings,
  active,
  onPick,
}: {
  headings: OutlineHeading[];
  active: string | null;
  onPick?: () => void;
}) {
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!onPick) return; // Desktop: native anchor jump + CSS scroll-behavior.
    event.preventDefault();
    onPick();
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  };

  return (
    <ul className="docs-outline-list">
      {headings.map((heading) => (
        <li key={heading.id} data-level={heading.level}>
          <a
            href={`#${heading.id}`}
            aria-current={heading.id === active ? "location" : undefined}
            onClick={(event) => go(event, heading.id)}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
