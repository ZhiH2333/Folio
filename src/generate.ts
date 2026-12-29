import { manifest } from "./artifact";
import { list } from "./posts";
import { read, Problem } from "./store";
import { relative, isAbsolute, sep as requireSep } from "node:path";
import MarkdownIt from "markdown-it";
import { join } from "node:path";
import * as fs from "node:fs";
import { workspace, requireValid } from "./store";
import { ensureCatalogs, loadCatalogs, splitTags } from "./catalog";
export const md = new MarkdownIt({ html: false });
export const escape = md.utils.escapeHtml;
export function page(title: string, content: string) {
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>body{max-width:41rem;margin:9vh auto;padding:0 6%;font:18px/1.9 Georgia,serif;color:#203043;overflow-wrap:anywhere}a{color:#1459a6}img{max-width:100%}pre{overflow:auto;background:#eff4f7;padding:1em}h1{line-height:1.3}</style><main><h1>${escape(title)}</h1>${content}</main></html>`;
}
export function generate(root: string, parent: string) {
  ensureCatalogs(root);
  const site = workspace(root);
  const catalogs = loadCatalogs(root, false);
  const render = (title: string, body: string) =>
    page(title, body).replace(
      "color:#1459a6",
      site.theme === "forest" ? "color:#216144" : "color:#1459a6",
    );
  requireValid(
    fs.realpathSync(parent) === parent &&
      (relative(root, parent).startsWith(".." + requireSep) ||
        isAbsolute(relative(root, parent))) &&
      root !== parent,
    "請選站點外的輸出位置",
  );
  const dir = fs.mkdtempSync(join(parent, "folio-"));
  const all = list(root);
  const posts = all.filter((p) => !p.draft);
  const files = [
    "index.html",
    "categories.html",
    "tags.html",
    ...posts.map((p) => p.slug + ".html"),
    ...catalogs.categories.map((c) => "category/" + c.slug + ".html"),
    ...catalogs.tags.map((t) => "tag/" + t.slug + ".html"),
  ];
  const links: string[] = [];
  for (const p of posts) {
    const tokens = md.parse(p.body, {});
    for (const block of tokens)
      for (const t of block.children ?? []) {
        if (t.type === "image") {
          const src = decodeURIComponent(String(t.attrGet("src") || ""));
          requireValid(
            /^media\/[\p{L}\p{N}_ -]+\.(png|jpg|jpeg|webp|gif)$/u.test(src),
            "請使用 media/ 下的本機圖片",
          );
          if (!files.includes(src)) {
            let image;
            try {
              image = read(join(root, src), 20000000);
            } catch {
              throw new Problem("請檢查圖片 " + src);
            }
            fs.mkdirSync(join(dir, "media"), { recursive: true });
            fs.writeFileSync(join(dir, src), image, { flag: "wx" });
            files.push(src);
          }
        }
        if (t.type === "link_open") {
          const href = String(t.attrGet("href") || "");
          requireValid(
            /^https?:\/\//i.test(href) ||
              (files.includes(href) && href.endsWith(".html")),
            "請檢查文章連結 " + p.title,
          );
        }
      }
    const name = p.slug + ".html";
    const body = md.renderer.render(tokens, md.options, {});
    fs.writeFileSync(
      join(dir, name),
      render(
        p.title,
        '<a href="index.html">返回首頁</a>' +
          "<small>" +
          escape([p.category, p.tags].filter(Boolean).join(" · ")) +
          "</small>" +
          body,
      ),
      { flag: "wx" },
    );
    if (!p.page)
      links.push('<p><a href="' + name + '">' + escape(p.title) + "</a></p>");
  }
  const writeList = (
    file: string,
    title: string,
    items: { href: string; label: string }[],
  ) => {
    if (file.includes("/"))
      fs.mkdirSync(join(dir, file.split("/")[0]), { recursive: true });
    const body =
      '<p><a href="' +
      (file.includes("/") ? "../" : "") +
      'index.html">返回首頁</a></p>' +
      items
        .map(
          (item) =>
            '<p><a href="' + item.href + '">' + escape(item.label) + "</a></p>",
        )
        .join("");
    fs.writeFileSync(join(dir, file), render(title, body), { flag: "wx" });
  };
  writeList(
    "categories.html",
    "分類",
    catalogs.categories.map((c) => ({
      href: "category/" + c.slug + ".html",
      label: c.name,
    })),
  );
  writeList(
    "tags.html",
    "標籤",
    catalogs.tags.map((t) => ({
      href: "tag/" + t.slug + ".html",
      label: t.name,
    })),
  );
  for (const c of catalogs.categories)
    writeList(
      "category/" + c.slug + ".html",
      c.name,
      posts
        .filter((p) => p.category === c.name)
        .map((p) => ({ href: "../" + p.slug + ".html", label: p.title })),
    );
  for (const t of catalogs.tags)
    writeList(
      "tag/" + t.slug + ".html",
      t.name,
      posts
        .filter((p) => splitTags(p.tags).includes(t.name))
        .map((p) => ({ href: "../" + p.slug + ".html", label: p.title })),
    );
  for (const item of catalogs.menus)
    requireValid(
      /^https?:\/\//i.test(item.link) || files.includes(item.link),
      "請檢查選單連結 " + item.name,
    );
  const nav = catalogs.menus
    .map(
      (item) =>
        '<p><a href="' +
        escape(item.link) +
        '">' +
        escape(item.name) +
        "</a></p>",
    )
    .join("");
  fs.writeFileSync(
    join(dir, "index.html"),
    render(
      site.title,
      (site.description ? "<p>" + escape(site.description) + "</p>" : "") +
        "<nav>" +
        nav +
        "</nav>" +
        links.join(""),
    ),
    { flag: "wx" },
  );
  requireValid(
    JSON.stringify(all) === JSON.stringify(list(root)) &&
      workspace(root).raw === site.raw,
    "內容變更，請重新生成",
  );
  return { dir, files, manifest: manifest(dir, files) };
}
