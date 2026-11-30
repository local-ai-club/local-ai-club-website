import { access, cp, readFile, rm, writeFile } from "node:fs/promises";

const outDir = new URL("../out/", import.meta.url);
const pagesDir = new URL("../dist/client/", import.meta.url);

const { allLocalizedRoutes, articleToPath } = await import("../app/lib/i18n-routes.ts");
const { default: articles } = await import("../.velite/articles.json", {
  with: { type: "json" },
});

const articleRoutes = articles
  .filter((article) => article.status === "published")
  .map((article) => {
    const pathname = articleToPath(article.lang, article.section, article.slug);
    return {
      output: `${pathname.slice(1)}/index.html`,
      marker: article.title,
    };
  });

const expectedRoutes = [...allLocalizedRoutes(), ...articleRoutes];

for (const route of expectedRoutes) {
  const htmlUrl = new URL(route.output, outDir);
  const html = await readFile(htmlUrl, "utf8");
  if (!html.includes("Local AI Club") || !html.includes(route.marker)) {
    throw new Error(`Static export verification failed for ${route.output}`);
  }
}

const rootNotFound = new URL("404.html", outDir);
const nestedNotFound = new URL("404/index.html", outDir);
const fallbackNotFound = await access(rootNotFound)
  .then(() => null)
  .catch(async () =>
    readFile(nestedNotFound, "utf8").catch(() =>
      readFile(new URL("index.html", outDir), "utf8"),
    ),
  );

if (fallbackNotFound !== null) {
  await writeFile(rootNotFound, fallbackNotFound, "utf8");
}
await writeFile(new URL(".nojekyll", outDir), "", "utf8");

await rm(pagesDir, { recursive: true, force: true });
await cp(outDir, pagesDir, { recursive: true });

console.log(`Verified and staged static Pages artifact in dist/client (${expectedRoutes.length} routes)`);
