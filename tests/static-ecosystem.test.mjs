import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

function readArtifact(relativePath) {
  return readFile(new URL(`../dist/client/${relativePath}`, import.meta.url), "utf8");
}

test("generates sitemap.xml with all localized routes and hreflang alternates", async () => {
  const sitemap = await readArtifact("sitemap.xml");
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 20);
  assert.match(sitemap, /<loc>https:\/\/local-ai\.club\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/local-ai\.club\/en\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/local-ai\.club\/learn\/run-first-local-model\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/local-ai\.club\/en\/learn\/run-first-local-model\/<\/loc>/);
  assert.match(sitemap, /hreflang="zh-CN" href="https:\/\/local-ai\.club\/learn\/"/);
  assert.match(sitemap, /hreflang="en" href="https:\/\/local-ai\.club\/en\/learn\/"/);
});

test("generates robots.txt pointing to canonical sitemap", async () => {
  const robots = await readArtifact("robots.txt");
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/local-ai\.club\/sitemap\.xml/);
});

test("generates isolated Chinese and English RSS 2.0 feeds", async () => {
  const [zhFeed, enFeed, zhHome, enHome] = await Promise.all([
    readArtifact("feed.xml"),
    readArtifact("en/feed.xml"),
    readArtifact("index.html"),
    readArtifact("en/index.html"),
  ]);

  assert.match(zhFeed, /<language>zh-CN<\/language>/);
  assert.match(zhFeed, /在一台普通电脑上运行第一个本地模型/);
  assert.doesNotMatch(zhFeed, /Run your first local model on an ordinary computer/);

  assert.match(enFeed, /<language>en<\/language>/);
  assert.match(enFeed, /Run your first local model on an ordinary computer/);
  assert.doesNotMatch(enFeed, /在一台普通电脑上运行第一个本地模型/);

  assert.match(zhHome, /type="application\/rss\+xml" href="https:\/\/local-ai\.club\/feed\.xml"/);
  assert.match(enHome, /type="application\/rss\+xml" href="https:\/\/local-ai\.club\/en\/feed\.xml"/);
});

test("generates language-isolated static search indexes", async () => {
  const [zhRaw, enRaw] = await Promise.all([
    readArtifact("search-index.zh.json"),
    readArtifact("search-index.en.json"),
  ]);

  const zhIndex = JSON.parse(zhRaw);
  const enIndex = JSON.parse(enRaw);

  assert.ok(Array.isArray(zhIndex) && zhIndex.length >= 25);
  assert.ok(Array.isArray(enIndex) && enIndex.length >= 25);

  assert.ok(zhIndex.some((item) => item.kind === "article" && item.href === "/learn/run-first-local-model"));
  assert.ok(zhIndex.some((item) => item.kind === "topic" && item.title.includes("llama.cpp")));
  assert.ok(!zhIndex.some((item) => item.title === "Run your first local model on an ordinary computer"));

  assert.ok(enIndex.some((item) => item.kind === "article" && item.href === "/en/learn/run-first-local-model"));
  assert.ok(!enIndex.some((item) => item.title === "在一台普通电脑上运行第一个本地模型"));
});
