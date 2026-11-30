import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { validateContentContract } from "../scripts/verify-content-contract.mjs";

const baseCompiledMeta = {
  section: "learn",
  slug: "demo-guide",
  difficulty: "beginner",
  readTime: 5,
  author: "Local AI Club",
  publishedAt: "2026-09-15",
  updatedAt: "2026-09-15",
  reproStatus: "pending",
  version: "0.1",
  license: "CC-BY-4.0",
  status: "published",
  tags: ["入门"],
  environment: { os: "macOS", engine: "Ollama", model: "7B 级开放模型" },
};

const validZhMd = `---
title: 示例指南
---

## 第一步

访问 [Ollama](https://ollama.com/)：

1. 安装运行时

\`\`\`bash
ollama pull qwen2.5:7b
\`\`\`
`;

const validEnMd = `---
title: Demo Guide
---

## Step One

Visit [Ollama](https://ollama.com/):

1. Install runtime

\`\`\`bash
ollama pull qwen2.5:7b
\`\`\`
`;

async function withTempArticles(setup) {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "local-ai-contract-"));
  try {
    return await setup(tempRoot);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

test("accepts a valid aligned bilingual article pair", async () => {
  await withTempArticles(async (articlesRoot) => {
    const dir = path.join(articlesRoot, "learn", "demo-guide");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.zh.md"), validZhMd);
    await writeFile(path.join(dir, "index.en.md"), validEnMd);

    const result = await validateContentContract({
      articlesRoot,
      compiledArticles: [
        { ...baseCompiledMeta, lang: "zh" },
        {
          ...baseCompiledMeta,
          lang: "en",
          tags: ["Beginner"],
          environment: { ...baseCompiledMeta.environment, model: "7B-class open model" },
        },
      ],
    });

    assert.equal(result.pairsChecked, 1);
    assert.deepEqual(result.errors, []);
  });
});

test("rejects missing counterpart file and language-suffixed slug", async () => {
  await withTempArticles(async (articlesRoot) => {
    const dir = path.join(articlesRoot, "learn", "demo-guide-zh");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.zh.md"), validZhMd);

    const result = await validateContentContract({
      articlesRoot,
      compiledArticles: [],
    });

    assert.equal(result.errors.length, 2);
    assert.match(result.errors[0], /without language suffixes/);
    assert.match(result.errors[1], /must contain exactly index\.zh\.md and index\.en\.md/);
  });
});

test("rejects drifted status, code fences, and outbound URLs", async () => {
  await withTempArticles(async (articlesRoot) => {
    const dir = path.join(articlesRoot, "learn", "demo-guide");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.zh.md"), validZhMd);
    await writeFile(
      path.join(dir, "index.en.md"),
      validEnMd
        .replace("https://ollama.com/", "https://example.com/")
        .replace("ollama pull qwen2.5:7b", "ollama pull qwen2.5:14b"),
    );

    const result = await validateContentContract({
      articlesRoot,
      compiledArticles: [
        { ...baseCompiledMeta, lang: "zh", status: "published" },
        { ...baseCompiledMeta, lang: "en", status: "draft", tags: ["Beginner", "Extra"] },
      ],
    });

    assert.ok(result.errors.some((err) => err.includes('Shared frontmatter "status" mismatch')));
    assert.ok(result.errors.some((err) => err.includes('"tags" count mismatch')));
    assert.ok(result.errors.some((err) => err.includes("Code blocks drifted")));
    assert.ok(result.errors.some((err) => err.includes("Outbound URLs drifted")));
  });
});
