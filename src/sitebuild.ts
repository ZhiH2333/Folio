import * as fs from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { folder, read, requireValid } from "./store";
import { listMarkdown, loadNote, openVault } from "./vault";
import { renderMarkdown } from "./markdown";
import { folioDir } from "./paths";

export type SiteConfig = {
  title: string;
  description: string;
  author: string;
  url: string;
  theme: string;
};

const defaults: SiteConfig = {
  title: "Folio",
  description: "",
  author: "",
  url: "",
  theme: "paper",
};

export function readSiteConfig(root: string): SiteConfig {
  const file = join(folioDir(root), "site.json");
  if (!fs.existsSync(file)) return { ...defaults, title: openVault(root).title };
  return { ...defaults, ...JSON.parse(read(file, 65536).toString()) };
}

export function writeSiteConfig(root: string, patch: Partial<SiteConfig>) {
  openVault(root);
  const next = { ...readSiteConfig(root), ...patch };
  requireValid(next.title.trim() && next.title.length <= 150, "請檢查站名");
  fs.mkdirSync(folioDir(root), { recursive: true });
  fs.writeFileSync(join(folioDir(root), "site.json"), JSON.stringify(next, null, 2));
  return next;
}

function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(site: SiteConfig, title: string, body: string, canonical = "") {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · ${escape(site.title)}</title><meta name="description" content="${escape(site.description)}">${canonical ? `<link rel="canonical" href="${escape(canonical)}">` : ""}<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(site.description)}"><style>
:root{color:#1b2430;background:#f7f8fa;font:16px/1.7 ui-sans-serif,system-ui,sans-serif}
body{margin:0}main{max-width:44rem;margin:0 auto;padding:2rem 1.2rem 4rem}
a{color:#1d4f91}img{max-width:100%}pre{overflow:auto;background:#eef2f6;padding:1rem}
nav{display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:2rem}small{color:#5b6775}
</style></head><body><main><nav><a href="index.html">${escape(site.title)}</a><a href="archives.html">歸檔</a><a href="tags.html">標籤</a></nav>${body}</main></body></html>`;
}

function slugFile(slug: string) {
  return slug.replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-|-$/g, "") || "note";
}

export function publishable(root: string) {
  return listMarkdown(root)
    .map((path) => loadNote(root, path))
    .filter((note) => note.publish && !note.draft);
}

export function buildSite(root: string, parent: string) {
  const vault = openVault(root);
  requireValid(vault.kind === "v2", "舊版站點請用原生成流程");
  folder(parent);
  requireValid(parent !== root && !parent.startsWith(root + "/"), "請選工作空間外的輸出位置");
  const site = readSiteConfig(root);
  const notes = publishable(root);
  const dir = fs.mkdtempSync(join(parent, "folio-"));
  const files: string[] = [];
  const write = (name: string, content: string | Buffer) => {
    const full = join(dir, name);
    fs.mkdirSync(join(full, ".."), { recursive: true });
    fs.writeFileSync(full, content, { flag: "wx" });
    files.push(name);
  };
  const used = new Set<string>();
  const pages = notes.map((note) => {
    let slug = slugFile(note.slug);
    if (used.has(slug)) slug = slug + "-" + createHash("sha1").update(note.path).digest("hex").slice(0, 6);
    used.add(slug);
    return { note, slug, href: slug + ".html" };
  });
  const byTitle = new Map(pages.map((p) => [p.note.title, p.href]));
  const byPath = new Map(pages.map((p) => [p.note.path.replace(/\.md$/i, ""), p.href]));
  for (const page of pages) {
    let html = renderMarkdown(page.note.body);
    html = html.replace(/href="#\/note\/([^"]+)"/g, (_m, raw) => {
      const target = decodeURIComponent(raw);
      const href = byTitle.get(target) || byPath.get(target) || byPath.get(target.replace(/\.md$/i, ""));
      return href ? `href="${href}"` : `href="#"`;
    });
    html = html.replace(/src="([^"]+)"/g, (all, src) => {
      if (/^https?:/i.test(src) || src.startsWith("media/")) return all;
      return all;
    });
    for (const match of page.note.body.matchAll(/!\[[^\]]*\]\((media\/[^)]+)\)|!\[\[([^[\]]+\.(?:png|jpe?g|gif|webp))\]\]/gi)) {
      const src = (match[1] || "media/" + match[2]).replace(/^\.\//, "");
      requireValid(/^media\/[\p{L}\p{N}_. -]+$/u.test(src), "請使用 media/ 下的本機圖片");
      if (!files.includes(src)) {
        write(src, read(join(root, src), 20000000));
      }
    }
    write(
      page.href,
      layout(
        site,
        page.note.title,
        `<article><h1>${escape(page.note.title)}</h1><small>${escape(page.note.tags.join(" · "))}</small>${html}</article>`,
        site.url ? site.url.replace(/\/$/, "") + "/" + page.href : "",
      ),
    );
  }
  const list = pages
    .map((p) => `<p><a href="${p.href}">${escape(p.note.title)}</a></p>`)
    .join("");
  write("index.html", layout(site, site.title, `<h1>${escape(site.title)}</h1><p>${escape(site.description)}</p>${list || "<p>尚無已發布文章</p>"}`));
  write("archives.html", layout(site, "歸檔", `<h1>歸檔</h1>${list || "<p>尚無已發布文章</p>"}`));
  const tags = new Map<string, typeof pages>();
  for (const page of pages) for (const tag of page.note.tags) tags.set(tag, [...(tags.get(tag) || []), page]);
  write(
    "tags.html",
    layout(
      site,
      "標籤",
      `<h1>標籤</h1>` +
        [...tags.keys()]
          .sort()
          .map((tag) => `<p><a href="tag-${tag.replace(/[^\p{L}\p{N}-]+/gu, "-")}.html">${escape(tag)}</a> · ${tags.get(tag)!.length}</p>`)
          .join(""),
    ),
  );
  for (const [tag, items] of tags)
    write(
      "tag-" + tag.replace(/[^\p{L}\p{N}-]+/gu, "-") + ".html",
      layout(site, tag, `<h1>${escape(tag)}</h1>` + items.map((p) => `<p><a href="${p.href}">${escape(p.note.title)}</a></p>`).join("")),
    );
  write("404.html", layout(site, "找不到頁面", "<h1>找不到頁面</h1><p><a href=\"index.html\">返回首頁</a></p>"));
  const rssItems = pages
    .map((p) => `<item><title>${escape(p.note.title)}</title><link>${escape(p.href)}</link><description>${escape(p.note.body.slice(0, 200))}</description></item>`)
    .join("");
  write("rss.xml", `<?xml version="1.0"?><rss version="2.0"><channel><title>${escape(site.title)}</title>${rssItems}</channel></rss>`);
  write(
    "sitemap.xml",
    `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["index.html", "archives.html", "tags.html", ...pages.map((p) => p.href)].map((href) => `<url><loc>${escape(href)}</loc></url>`).join("")}</urlset>`,
  );
  write("robots.txt", "User-agent: *\nAllow: /\nSitemap: sitemap.xml\n");
  write(
    "search.json",
    JSON.stringify(pages.map((p) => ({ title: p.note.title, href: p.href, tags: p.note.tags, text: p.note.body.slice(0, 3000) }))),
  );
  return { dir, files, notes: pages.length };
}
