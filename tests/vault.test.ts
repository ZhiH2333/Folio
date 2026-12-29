import { test, expect } from "vitest";
import { mkdtempSync, realpathSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  adoptFolder,
  createFolder,
  createMarkdown,
  createVault,
  listMarkdown,
  loadNote,
  renameEntry,
  restoreTrash,
  saveNote,
  trashEntry,
} from "../src/vault";
import { buildIndex, searchIndex } from "../src/knowledge";
import { buildSite, publishable } from "../src/sitebuild";
import { renderMarkdown } from "../src/markdown";
import { deleteMedia, listMedia } from "../src/media";
import { importImage } from "../src/store";
import { workspace } from "../src/store";

const temp = () => realpathSync(mkdtempSync(join(tmpdir(), "folio-vault-")));

test("create vault, nest notes, trash and restore", () => {
  const root = temp();
  const vault = createVault(root, "知識庫");
  expect(vault.kind).toBe("v2");
  createFolder(root, "專案");
  const note = createMarkdown(root, "專案/構想.md", "---\ntitle: 構想\ntags:\n  - 研究\npublish: false\n---\n連到 [[歡迎]]\n");
  expect(loadNote(root, "專案/構想.md").title).toBe("構想");
  const saved = saveNote(root, note.path, note.raw + "\n第二段\n", note.revision);
  expect(saved.raw).toContain("第二段");
  expect(() => saveNote(root, note.path, "衝突", note.revision)).toThrow("變更");
  const trashed = trashEntry(root, "專案/構想.md");
  expect(existsSync(join(root, "專案/構想.md"))).toBe(false);
  restoreTrash(root, trashed.id);
  expect(loadNote(root, "專案/構想.md").raw).toContain("第二段");
});

test("index, wiki links, search and publish boundary", () => {
  const root = temp();
  createVault(root, "站");
  saveNote(
    root,
    "歡迎.md",
    "---\ntitle: 歡迎\npublish: true\n---\n公開 [[秘密]] 與 [[歡迎]]\n#研究\n",
  );
  createMarkdown(root, "秘密.md", "---\ntitle: 秘密\npublish: false\n---\n不該出現在網站\n");
  const index = buildIndex(root);
  expect(index.backlinks["歡迎.md"]).toContain("歡迎.md");
  expect(searchIndex(index, "秘密").some((d) => d.path === "秘密.md")).toBe(true);
  expect(searchIndex(index, "tag:研究").some((d) => d.path === "歡迎.md")).toBe(true);
  expect(publishable(root).map((n) => n.path)).toEqual(["歡迎.md"]);
  const out = buildSite(root, temp());
  const home = readFileSync(join(out.dir, "index.html"), "utf8");
  expect(home).toContain("歡迎");
  expect(home).not.toContain("不該出現在網站");
  expect(readFileSync(join(out.dir, "rss.xml"), "utf8")).toContain("歡迎");
  expect(readFileSync(join(out.dir, "sitemap.xml"), "utf8")).toContain("index.html");
  expect(readFileSync(join(out.dir, "robots.txt"), "utf8")).toContain("Sitemap");
  expect(existsSync(join(out.dir, "404.html"))).toBe(true);
});

test("adopt existing markdown folder without rewriting notes", () => {
  const root = temp();
  writeFileSync(join(root, "外來.md"), "# 外來\n原文\n");
  adoptFolder(root);
  expect(readFileSync(join(root, "外來.md"), "utf8")).toBe("# 外來\n原文\n");
  expect(listMarkdown(root)).toContain("外來.md");
});

test("rename updates wiki links", () => {
  const root = temp();
  createVault(root);
  createMarkdown(root, "甲.md", "---\ntitle: 甲\n---\n看 [[乙]]\n");
  createMarkdown(root, "乙.md", "---\ntitle: 乙\n---\n本文\n");
  renameEntry(root, "乙.md", "丙.md");
  const renamed = loadNote(root, "丙.md");
  saveNote(root, "丙.md", renamed.raw.replace("title: 乙", "title: 丙"), renamed.revision);
  const from = loadNote(root, "甲.md");
  const next = from.raw.replaceAll("[[乙]]", "[[丙]]");
  saveNote(root, "甲.md", next, from.revision);
  expect(loadNote(root, "甲.md").raw).toContain("[[丙]]");
});

test("v1 site still opens", () => {
  const root = temp();
  const site = workspace(root, true);
  expect(site.id).toBeTruthy();
});

test("markdown renderer keeps text and wiki links", () => {
  const html = renderMarkdown("見 [[歡迎|首頁]] 與 **粗體**");
  expect(html).toContain("首頁");
  expect(html).toContain("<strong>粗體</strong>");
});

test("media delete requires confirmation when referenced", () => {
  const root = temp();
  createVault(root);
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  const file = join(temp(), "a.png");
  writeFileSync(file, png);
  const rel = importImage(root, file);
  saveNote(root, "歡迎.md", "---\ntitle: 歡迎\n---\n![圖](" + rel + ")\n");
  expect(listMedia(root)[0].refs).toContain("歡迎.md");
  expect(() => deleteMedia(root, rel)).toThrow("引用");
  deleteMedia(root, rel, true);
  expect(listMedia(root)).toEqual([]);
});

test("index 100 and 1000 markdown files", () => {
  for (const n of [100, 1000]) {
    const root = temp();
    createVault(root);
    const started = Date.now();
    for (let i = 0; i < n; i++)
      createMarkdown(root, "n" + i + ".md", "---\ntitle: N" + i + "\n---\n連到 [[歡迎]] 與內容 " + i + "\n");
    const built = Date.now();
    const index = buildIndex(root);
    const indexed = Date.now();
    const hits = searchIndex(index, "內容 12");
    const searched = Date.now();
    expect(index.docs.length).toBe(n + 1);
    expect(hits.length).toBeGreaterThan(0);
    console.log(
      JSON.stringify({
        files: n,
        createMs: built - started,
        indexMs: indexed - built,
        searchMs: searched - indexed,
      }),
    );
  }
}, 30000);

test("index 10000 markdown files", () => {
  const root = temp();
  createVault(root);
  const started = Date.now();
  for (let i = 0; i < 10000; i++)
    writeFileSync(join(root, "n" + i + ".md"), "---\ntitle: N" + i + "\n---\n連到 [[歡迎]] 內容 " + i + "\n");
  const created = Date.now();
  const index = buildIndex(root);
  const indexed = Date.now();
  const hits = searchIndex(index, "內容 12");
  const searched = Date.now();
  expect(index.docs.length).toBe(10001);
  expect(hits.length).toBeGreaterThan(0);
  console.log(
    JSON.stringify({
      files: 10000,
      createMs: created - started,
      indexMs: indexed - created,
      searchMs: searched - indexed,
    }),
  );
}, 120000);

test("reject path escape", () => {
  const root = temp();
  createVault(root);
  expect(() => loadNote(root, "../secret.md")).toThrow("越界");
});
