import { parse, stringify } from "yaml";
import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import * as fs from "node:fs";
import { read, workspace, uuid, requireValid } from "./store";
import type { Post } from "./api";
export function decode(bytes: Buffer, name: string): Post {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const parts = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  requireValid(parts && parts[1].length < 16384, "文章缺少有效檔頭");
  const meta = parse(parts[1], { maxAliasCount: 0, schema: "core" });
  const { id, title, slug, updated } = meta;
  requireValid(
    Object.keys(meta).every((k) =>
      [
        "id",
        "title",
        "slug",
        "updated",
        "draft",
        "page",
        "tags",
        "category",
      ].includes(k),
    ) &&
      ["draft", "page"].every(
        (k) => !(k in meta) || typeof meta[k] === "boolean",
      ) &&
      ["tags", "category"].every(
        (k) => !(k in meta) || typeof meta[k] === "string",
      ) &&
      typeof id === "string" &&
      uuid.test(id) &&
      id + ".md" === name &&
      typeof title === "string" &&
      title.trim() &&
      typeof slug === "string" &&
      uuid.test(slug) &&
      typeof updated === "string" &&
      Number.isFinite(Date.parse(updated)),
    "文章格式錯誤，請核對 ID 及欄位",
  );
  return {
    id,
    title,
    slug,
    updated,
    body: text.slice(parts[0].length),
    draft: meta.draft ?? false,
    page: meta.page ?? false,
    category: meta.category ?? "",
    tags: meta.tags ?? "",
    revision: createHash("sha256").update(bytes).digest("hex"),
  };
}
export function list(root: string) {
  workspace(root);
  const dir = join(root, "posts");
  const items = fs
    .readdirSync(dir)
    .filter((f) => /\.md$/i.test(f))
    .map((f) => decode(read(join(dir, f)), f));
  requireValid(
    new Set(items.map((p) => p.slug)).size === items.length,
    "重複網址",
  );
  return items.sort((a, b) => b.updated.localeCompare(a.updated));
}
export function save(root: string, input: Post) {
  const items = list(root);
  requireValid(
    typeof input.title === "string" &&
      input.title.trim() &&
      input.title.length <= 300 &&
      typeof input.body === "string",
    "請填寫標題（最多 300 字）",
  );
  const prior = items.find((p) => p.id === input.id);
  requireValid(
    input.id === "" || (prior && prior.revision === input.revision),
    "磁碟內容已變更，請另存新文章",
  );
  const id = prior?.id ?? randomUUID();
  const bytes = Buffer.from(
    "---\n" +
      stringify({
        draft: input.draft ?? false,
        page: input.page ?? false,
        tags: input.tags ?? "",
        category: input.category ?? "",
        id,
        title: input.title,
        slug: prior?.slug ?? id,
        updated: new Date().toISOString(),
      }) +
      "---\n" +
      input.body,
  );
  const name = id + ".md",
    file = join(root, "posts", name),
    tmp = file + "." + randomUUID();
  requireValid(
    bytes.length <= 5000000 && decode(bytes, name).body === input.body,
    "文章過大或編碼異常",
  );
  fs.writeFileSync(tmp, bytes, { flag: "wx", flush: true, mode: 0o600 });
  if (prior) {
    const old = read(file);
    requireValid(decode(old, name).revision === prior.revision, "內容衝突");
    fs.writeFileSync(tmp + ".bak", old, {
      flag: "wx",
      flush: true,
      mode: 0o600,
    });
    requireValid(read(file).equals(old), "內容衝突");
    fs.renameSync(tmp, file);
  } else {
    fs.linkSync(tmp, file);
    fs.unlinkSync(tmp);
  }
  const actual = read(file);
  requireValid(actual.equals(bytes), "請核對保存結果");
  return decode(actual, name);
}
