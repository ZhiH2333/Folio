import { test, expect } from "vitest";
import { mkdtempSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { workspace } from "../src/store";
export const temp = () => realpathSync(mkdtempSync(join(tmpdir(), "測試 站")));
test("create and reopen without overwrite", () => {
  const dir = temp(),
    site = workspace(dir, true);
  expect(() => workspace(dir, true)).toThrow("空資料夾");
  expect(workspace(dir)).toEqual(site);
});
import { list, save } from "../src/posts";
export const blank = {
  id: "",
  title: "雨: 後",
  body: "**正文**\n---\n",
  updated: "",
  revision: "",
  slug: "",
};
test("YAML roundtrip and stale writes", () => {
  const dir = temp();
  workspace(dir, true);
  const a = save(dir, blank);
  expect(list(dir)).toEqual([a]);
  const b = save(dir, { ...a, title: "第二版" });
  expect(() => save(dir, a)).toThrow("變更");
  expect(list(dir)).toEqual([b]);
});
import * as fs from "node:fs";
test("permission denial leaves old article and backup recoverable", () => {
  const root = temp();
  workspace(root, true);
  const dir = join(root, "posts"),
    a = save(root, blank);
  const file = join(dir, a.id + ".md");
  const before = fs.readFileSync(file);
  fs.chmodSync(dir, 0o500);
  try {
    expect(() => save(root, { ...a, title: "失敗" })).toThrow(/EACCES|EPERM/);
  } finally {
    fs.chmodSync(dir, 0o700);
  }
  expect(fs.readFileSync(file)).toEqual(before);
  save(root, { ...a, title: "成功" });
  const bak = fs.readdirSync(dir).find((f) => f.endsWith(".bak"))!;
  expect(fs.readFileSync(join(dir, bak))).toEqual(before);
  fs.writeFileSync(file + ".interrupted", "partial");
  expect(list(root)[0].title).toBe("成功");
});
test("reject indirect paths and invalid input", () => {
  const root = temp();
  workspace(root, true);
  expect(() => save(root, { ...blank, title: " " })).toThrow("標題");
  fs.symlinkSync(join(root, "site.json"), join(root, "posts", "foreign.md"));
  expect(() => list(root)).toThrow("連結");
});
import { generate } from "../src/generate";
test("isolated builds", () => {
  const root = temp();
  workspace(root, true);
  expect(() => generate(root, root)).toThrow("輸出");
  const out = temp(),
    a = generate(root, out),
    b = generate(root, out);
  expect(b.dir).not.toEqual(a.dir);
  expect(fs.readFileSync(join(a.dir, "index.html"), "utf8")).toContain("<h1>");
});
test("real static site and relative images", () => {
  const root = temp();
  workspace(root, true);
  const p = save(root, {
    ...blank,
    title: "<img>",
    body: "**文字** <script>x</script> ![圖](media/a.png)",
  });
  const out = temp();
  expect(() => generate(root, out)).toThrow("圖片");
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  fs.writeFileSync(join(root, "media/a.png"), png);
  const { dir } = generate(root, out);
  expect(fs.readFileSync(join(dir, "media/a.png"))).toEqual(png);
  const html = fs.readFileSync(join(dir, p.slug + ".html"), "utf8");
  expect(html).toContain("<strong>文字</strong>");
  expect(html).not.toContain("<script>");
  expect(fs.readFileSync(join(dir, "index.html"), "utf8")).toContain(
    p.slug + ".html",
  );
});
import { serve } from "../src/preview";
test("fail closed and retry", async () => {
  const root = temp(),
    out = temp();
  workspace(root, true);
  const a = save(root, { ...blank, body: "[錯](../secret)" });
  expect(() => generate(root, out)).toThrow("連結");
  expect(list(root)).toEqual([a]);
  save(root, { ...a, body: "可重試" });
  fs.chmodSync(out, 0o500);
  try {
    expect(() => generate(root, out)).toThrow(/EACCES|EPERM/);
  } finally {
    fs.chmodSync(out, 0o700);
  }
  const p = await serve(generate(root, out));
  try {
    expect((await fetch(p.url, { method: "POST" })).status).toBe(404);
    expect((await fetch(p.url + "..%2Fsite.json")).status).toBe(404);
    expect(
      (await fetch(p.url)).headers.get("content-security-policy"),
    ).toContain("default-src 'none'");
  } finally {
    p.stop();
  }
  await expect(fetch(p.url)).rejects.toThrow();
  fs.writeFileSync(join(root, "site.json"), "{}");
  expect(() => generate(root, out)).toThrow("格式");
});
test("navigation pages, metadata and draft exclusion", () => {
  const root = temp();
  workspace(root, true);
  save(root, { ...blank, draft: true, title: "private" });
  const p = save(root, {
    ...blank,
    page: true,
    tags: "旅行",
    category: "遊記",
  });
  const { dir } = generate(root, temp());
  const html = fs.readFileSync(join(dir, "index.html"), "utf8");
  expect(html).not.toContain("private");
  expect(html).toContain("<nav><p><a");
  expect(fs.readFileSync(join(dir, p.slug + ".html"), "utf8")).toContain(
    "遊記 · 旅行",
  );
});
import { importImage, settings } from "../src/store";
test("theme and safe import", () => {
  const dir = temp(),
    site = workspace(dir, true);
  settings(site, "森林", "forest");
  expect(() => settings(site, "覆寫", "blue")).toThrow("變更");
  expect(() => importImage(dir, join(dir, "site.json"))).toThrow("PNG");
  const file = join(temp(), "a.png");
  fs.writeFileSync(
    file,
    Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
      "base64",
    ),
  );
  expect(fs.readFileSync(join(dir, importImage(dir, file)))).toEqual(
    fs.readFileSync(file),
  );
  expect(
    fs.readFileSync(join(generate(dir, temp()).dir, "index.html"), "utf8"),
  ).toContain("#216144");
});
import { inspect } from "../src/migrate";
test("read-only migration inspection", () => {
  const source = temp();
  fs.mkdirSync(join(source, "posts"));
  const path = join(source, "posts", "a.md");
  const body =
    "---\ntitle: 文章\ntags: [山]\npublished: true\nhideInList: true\n---\n正文";
  fs.writeFileSync(path, body);
  expect(inspect(source).posts[0]).toMatchObject({
    title: "文章",
    tags: "山",
    draft: true,
  });
  expect(fs.readFileSync(path, "utf8")).toBe(body);
  expect(fs.readdirSync(source)).toEqual(["posts"]);
});
import { migrate } from "../src/migrate";
test("import outside source and generate referenced image", () => {
  const s = temp();
  fs.mkdirSync(join(s, "posts"));
  fs.mkdirSync(join(s, "post-images"));
  const data = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  fs.writeFileSync(join(s, "post-images", "a.png"), data);
  const file = join(s, "posts", "a.md");
  const orig =
    "---\ntitle: 山\npublished: true\ncategories: [景色]\ntags: [日記]\n---\n![雨](/post-images/a.png)";
  fs.writeFileSync(file, orig);
  const plan = inspect(s);
  expect(() => migrate(plan, s)).toThrow("來源");
  const dir = migrate(plan, temp()),
    posts = list(dir);
  expect(posts).toHaveLength(1);
  expect(posts[0].category).toBe("景色");
  const output = generate(dir, temp());
  expect(
    fs.readFileSync(
      join(
        output.dir,
        output.files.find((f) => f.startsWith("media/"))!,
      ),
    ),
  ).toEqual(data);
  expect(fs.readFileSync(file, "utf8")).toBe(orig);
  expect(fs.readFileSync(join(s, "post-images", "a.png"))).toEqual(data);
});
test("changed and foreign files fail preflight", async () => {
  const root = temp();
  workspace(root, true);
  const out = generate(root, temp()),
    p = await serve(out);
  try {
    expect(p.verify()).toBe(out.dir);
    fs.appendFileSync(join(out.dir, "index.html"), "changed");
    expect(() => p.verify()).toThrow("變動");
    expect((await fetch(p.url)).status).toBe(404);
    fs.writeFileSync(join(out.dir, "secret.txt"), "private");
    expect(() => p.verify()).toThrow("額外");
  } finally {
    p.stop();
  }
});
import { readRecent, writeRecent } from "../src/prefs";
test("recent workspace preference roundtrip", () => {
  const userData = temp(),
    site = workspace(temp(), true);
  expect(readRecent(userData)).toBeUndefined();
  writeRecent(userData, { path: site.root, siteId: site.id });
  expect(readRecent(userData)).toEqual({ path: site.root, siteId: site.id });
  fs.writeFileSync(join(userData, "recent.json"), "{");
  expect(() => readRecent(userData)).toThrow("損壞");
});
import {
  ensureCatalogs,
  saveCategory,
  saveTag,
  saveMenu,
  loadCatalogs,
} from "../src/catalog";
import { deleteMedia, listMedia } from "../src/store";
test("catalogs cascade and menus generate", () => {
  const root = temp();
  workspace(root, true);
  const post = save(root, {
    ...blank,
    title: "山谷",
    category: "遊記",
    tags: "行旅",
    body: "正文",
  });
  ensureCatalogs(root);
  expect(loadCatalogs(root).categories[0].name).toBe("遊記");
  saveCategory(root, {
    id: loadCatalogs(root).categories[0].id,
    name: "旅行",
    slug: "travel",
  });
  expect(list(root)[0].category).toBe("旅行");
  saveTag(root, { name: "山", slug: "shan" });
  saveMenu(root, { name: "分類", link: "categories.html" });
  const out = generate(root, temp());
  const home = fs.readFileSync(join(out.dir, "index.html"), "utf8");
  expect(home).toContain("categories.html");
  expect(fs.readFileSync(join(out.dir, "category/travel.html"), "utf8")).toContain(
    "山谷",
  );
  expect(post.title).toBe("山谷");
});
test("media delete refuses referenced files", () => {
  const root = temp();
  workspace(root, true);
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  const src = join(temp(), "a.png");
  fs.writeFileSync(src, png);
  const path = importImage(root, src);
  const name = path.slice("media/".length);
  save(root, { ...blank, title: "圖", body: "![圖](" + path + ")" });
  expect(listMedia(root)).toHaveLength(1);
  expect(() => deleteMedia(root, name, list(root))).toThrow("引用");
  save(root, { ...list(root)[0], body: "無圖" });
  deleteMedia(root, name, list(root));
  expect(listMedia(root)).toHaveLength(0);
});
