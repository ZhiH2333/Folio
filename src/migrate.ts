import { join } from "node:path";
import { readdirSync } from "node:fs";
import { parse } from "yaml";
import { folder, read, requireValid, imageType } from "./store";
function strings(value: unknown) {
  if (value == null) return "";
  requireValid(
    Array.isArray(value) && value.every((x) => typeof x === "string"),
    "分類或標籤須為文字陣列",
  );
  return value.join("、");
}
export function inspect(source: string) {
  folder(source);
  const dir = join(source, "posts");
  folder(dir);
  const files = readdirSync(dir).filter((n) => n.endsWith(".md"));
  requireValid(
    files.length > 0 && files.length <= 500,
    "每次限 1 至 500 篇 Markdown",
  );
  const images = new Map<string, Buffer>();
  let total = 0;
  function load(path: string) {
    const b = read(path, 20000000);
    total += b.length;
    requireValid(total <= 50000000, "匯入資料超過 50 MB");
    return b;
  }
  const posts = files.map((name) => {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      load(join(dir, name)),
    );
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
    requireValid(m && m[1].length < 16384, "無有效檔頭 " + name);
    const meta = parse(m[1], { maxAliasCount: 0 });
    requireValid(
      typeof meta?.title === "string" &&
        meta.title.trim() &&
        typeof meta.published === "boolean",
      "缺少標題或發布欄位 " + name,
    );
    const body = text.slice(m[0].length);
    for (const match of body.matchAll(
      /!\[[^\]]*\]\(\/post-images\/([\p{L}\p{N}_. -]+)\)/gu,
    )) {
      const key = match[1];
      requireValid(!key.startsWith(".") && !key.endsWith("."), "圖片路徑無效");
      folder(join(source, "post-images"));
      if (!images.has(key)) {
        const data = load(join(source, "post-images", key));
        imageType(data);
        images.set(key, data);
      }
    }
    return {
      id: "",
      slug: "",
      updated: "",
      revision: "",
      body,
      title: meta.title as string,
      draft: !meta.published || !!meta.hideInList,
      tags: strings(meta.tags),
      category: strings(meta.categories),
    };
  });
  return { source, posts, images };
}
