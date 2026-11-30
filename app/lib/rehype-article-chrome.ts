import type { Lang } from "./i18n-routes";

type HastText = { type: "text"; value: string };
type HastElement = {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children: HastNode[];
};
type HastRoot = { type: "root"; children: HastNode[] };
type HastNode = HastElement | HastText | { type: string; children?: HastNode[] };

function isElement(node: HastNode): node is HastElement {
  return node.type === "element";
}

function safeCodeLang(properties: Record<string, unknown> | undefined): string {
  const rawClass = properties?.className;
  const classes = Array.isArray(rawClass)
    ? rawClass.map(String)
    : typeof rawClass === "string"
      ? rawClass.split(/\s+/)
      : [];
  const langClass = classes.find((cls) => cls.startsWith("language-"));
  const candidate = langClass ? langClass.slice("language-".length).trim().toLowerCase() : "";
  return /^[a-z0-9+#-]+$/.test(candidate) ? candidate : "code";
}

function el(
  tagName: string,
  properties: Record<string, unknown>,
  children: HastNode[] = [],
): HastElement {
  return { type: "element", tagName, properties, children };
}

function txt(value: string): HastText {
  return { type: "text", value };
}

function textOf(node: HastNode): string {
  if (node.type === "text") {
    return (node as HastText).value;
  }
  return "children" in node && node.children ? node.children.map(textOf).join("") : "";
}

export function rehypeArticleChrome() {
  return (tree: HastRoot, file: { path?: string }) => {
    const lang: Lang = file.path?.endsWith(".zh.md") ? "zh" : "en";
    const copyLabel = lang === "zh" ? "复制" : "Copy";
    const scrollHint =
      lang === "zh" ? "左右滑动查看完整表格" : "Scroll horizontally to see all columns";
    let tableNumber = 0;
    const usedIds = new Map<string, number>();

    function uniqueSlug(text: string): string {
      const base =
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, "-")
          .replace(/^-+|-+$/g, "") || "section";
      const count = usedIds.get(base) ?? 0;
      usedIds.set(base, count + 1);
      return count === 0 ? base : `${base}-${count + 1}`;
    }

    function transformChildren(nodes: HastNode[]): HastNode[] {
      return nodes.map((node) => {
        if (!isElement(node)) {
          return node;
        }

        if (node.tagName === "pre") {
          const codeNode = node.children.find(
            (child): child is HastElement => isElement(child) && child.tagName === "code",
          );
          if (!codeNode) {
            return node;
          }
          const language = safeCodeLang(codeNode.properties);
          codeNode.properties = { ...codeNode.properties, className: [`language-${language}`] };

          return el("figure", { className: ["article-code"], "data-lang": language }, [
            el("figcaption", {}, [
              el("span", { className: ["article-code-dots"], "aria-hidden": "true" }, [
                el("i", {}),
                el("i", {}),
                el("i", {}),
              ]),
              el("span", { className: ["article-code-lang"] }, [txt(language)]),
              el(
                "button",
                {
                  type: "button",
                  className: ["article-code-copy"],
                  "data-copy-code": "",
                  "aria-live": "polite",
                },
                [txt(copyLabel)],
              ),
            ]),
            el("pre", {}, [codeNode]),
          ]);
        }

        if (node.tagName === "table") {
          tableNumber += 1;
          const label = lang === "zh" ? `表格 ${tableNumber}` : `Table ${tableNumber}`;
          const nextTable: HastElement = {
            ...node,
            children: transformChildren(node.children),
          };
          return el("div", { className: ["article-table"] }, [
            el("p", { className: ["article-table-hint"], "aria-hidden": "true" }, [
              txt(`↔ ${scrollHint}`),
            ]),
            el(
              "div",
              {
                className: ["article-table-scroll"],
                role: "region",
                "aria-label": `${label} · ${scrollHint}`,
                tabIndex: 0,
              },
              [nextTable],
            ),
          ]);
        }

        const props = { ...(node.properties ?? {}) };
        let tagName = node.tagName;

        if (tagName === "h1") {
          tagName = "h2";
        }

        // Outline anchors: give h2/h3 a stable id derived from their text.
        if ((tagName === "h2" || tagName === "h3") && typeof props.id !== "string") {
          props.id = uniqueSlug(textOf(node));
        }

        if (lang === "zh") {
          const ariaLabel = props.ariaLabel ?? props["aria-label"];
          if (typeof ariaLabel === "string") {
            const match = /^Back to reference (.+)$/.exec(ariaLabel);
            if (match) {
              delete props.ariaLabel;
              props["aria-label"] = `返回引用 ${match[1]}`;
            }
          }
          if (tagName === "h2" && props.id === "footnote-label") {
            return {
              ...node,
              tagName,
              properties: props,
              children: [txt("脚注")],
            };
          }
        }

        return {
          ...node,
          tagName,
          properties: props,
          children: transformChildren(node.children),
        };
      });
    }

    tree.children = transformChildren(tree.children);
  };
}
