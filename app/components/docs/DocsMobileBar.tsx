"use client";

import { useRef, useState, type ReactNode, type RefObject } from "react";
import type { DocsGroup, OutlineHeading } from "../../lib/docs-nav";
import type { DocsCopy } from "./copy";
import { DocsPageList } from "./DocsSidebar";
import { OutlineList } from "./DocsOutline";
import { useActiveHeading } from "./useActiveHeading";

type Sheet = "pages" | "outline";

export default function DocsMobileBar({
  groups,
  headings,
  copy,
}: {
  groups: DocsGroup[];
  headings: OutlineHeading[];
  copy: DocsCopy;
}) {
  const active = useActiveHeading(headings.map((h) => h.id));
  const activeText = headings.find((h) => h.id === active)?.text;
  const pagesRef = useRef<HTMLDialogElement>(null);
  const outlineRef = useRef<HTMLDialogElement>(null);
  const [openSheet, setOpenSheet] = useState<Sheet | null>(null);

  const open = (sheet: Sheet) => {
    const dialog = (sheet === "pages" ? pagesRef : outlineRef).current;
    if (!dialog) return;
    dialog.showModal();
    setOpenSheet(sheet);
    dialog.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  };
  const close = () => {
    pagesRef.current?.close();
    outlineRef.current?.close();
  };

  return (
    <>
      <div className="docs-bar">
        <button type="button" onClick={() => open("pages")} aria-haspopup="dialog" aria-expanded={openSheet === "pages"}>
          <span aria-hidden="true">☰</span>
          <span className="docs-bar-text">{copy.pages}</span>
        </button>
        {headings.length > 0 ? (
          <button type="button" onClick={() => open("outline")} aria-haspopup="dialog" aria-expanded={openSheet === "outline"}>
            <span aria-hidden="true">§</span>
            <span className="docs-bar-text">{activeText ?? copy.outline}</span>
          </button>
        ) : null}
      </div>
      <DocsSheet dialogRef={pagesRef} title={copy.pages} closeLabel={copy.close} onClosed={() => setOpenSheet(null)}>
        <DocsPageList groups={groups} onPick={close} />
      </DocsSheet>
      <DocsSheet dialogRef={outlineRef} title={copy.outline} closeLabel={copy.close} onClosed={() => setOpenSheet(null)}>
        <OutlineList headings={headings} active={active} onPick={close} />
      </DocsSheet>
    </>
  );
}

function DocsSheet({
  dialogRef,
  title,
  closeLabel,
  onClosed,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  closeLabel: string;
  onClosed: () => void;
  children: ReactNode;
}) {
  return (
    <dialog
      ref={dialogRef}
      className="docs-sheet"
      aria-label={title}
      onClose={onClosed}
      // The dialog box has no padding, so a click on the element itself is a click outside the sheet.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="docs-sheet-body">
        <div className="docs-sheet-head">
          <strong>{title}</strong>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label={closeLabel}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="docs-sheet-scroll">{children}</div>
      </div>
    </dialog>
  );
}
