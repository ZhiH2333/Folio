import * as fs from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { read, workspace, requireValid, uuid } from "./store";
import { list, save } from "./posts";
import type { MenuItem, Term } from "./api";
export const slugOk = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;
export function splitTags(tags = "") {
  return tags
    .split("、")
    .map((s) => s.trim())
    .filter(Boolean);
}
export function joinTags(names: string[]) {
  return [...new Set(names.map((s) => s.trim()).filter(Boolean))].join("、");
}
export function slugify(name: string) {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug && slugOk.test(slug) ? slug : randomUUID();
}
function uniqueSlug(name: string, used: string[]) {
  const base = slugify(name);
  if (!used.includes(base)) return base;
  for (let i = 2; i < 1000; i++) {
    const next = base + "-" + i;
    if (!used.includes(next)) return next;
  }
  return randomUUID();
}
function writeJson(file: string, data: unknown) {
  const bytes = Buffer.from(JSON.stringify(data, null, 2) + "\n");
  const tmp = file + "." + randomUUID();
  fs.writeFileSync(tmp, bytes, { flag: "wx", flush: true, mode: 0o600 });
  if (fs.existsSync(file)) {
    const old = read(file, 65536);
    fs.writeFileSync(tmp + ".bak", old, { flag: "wx", flush: true, mode: 0o600 });
    requireValid(read(file, 65536).equals(old), "清單衝突");
    fs.renameSync(tmp, file);
  } else {
    fs.linkSync(tmp, file);
    fs.unlinkSync(tmp);
  }
}
function readJson(file: string) {
  return JSON.parse(read(file, 65536).toString());
}
function terms(value: unknown, label: string): Term[] {
  requireValid(Array.isArray(value), label + "清單格式錯誤");
  const items = value.map((item) => {
    requireValid(
      item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        uuid.test(item.id) &&
        typeof item.name === "string" &&
        item.name.trim() &&
        item.name.length <= 80 &&
        typeof item.slug === "string" &&
        slugOk.test(item.slug),
      label + "清單格式錯誤",
    );
    return { id: item.id, name: item.name.trim(), slug: item.slug };
  });
  requireValid(
    new Set(items.map((x) => x.id)).size === items.length &&
      new Set(items.map((x) => x.name.toLowerCase())).size === items.length &&
      new Set(items.map((x) => x.slug.toLowerCase())).size === items.length,
    label + "重複",
  );
  return items;
}
function menusOf(value: unknown): MenuItem[] {
  requireValid(Array.isArray(value), "選單清單格式錯誤");
  const items = value.map((item) => {
    requireValid(
      item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        uuid.test(item.id) &&
        typeof item.name === "string" &&
        item.name.trim() &&
        item.name.length <= 80 &&
        typeof item.link === "string" &&
        item.link.trim(),
      "選單清單格式錯誤",
    );
    return { id: item.id, name: item.name.trim(), link: item.link.trim() };
  });
  requireValid(
    new Set(items.map((x) => x.id)).size === items.length,
    "選單重複",
  );
  return items;
}
export function allowedLinks(root: string) {
  const posts = list(root).filter((p) => !p.draft);
  const { categories, tags } = loadCatalogs(root);
  return new Set([
    "index.html",
    "categories.html",
    "tags.html",
    ...posts.map((p) => p.slug + ".html"),
    ...categories.map((c) => "category/" + c.slug + ".html"),
    ...tags.map((t) => "tag/" + t.slug + ".html"),
  ]);
}
export function requireLink(root: string, link: string) {
  requireValid(
    /^https?:\/\//i.test(link) || allowedLinks(root).has(link),
    "請使用站內頁面或 http(s) 連結",
  );
}
export function loadCatalogs(root: string, ensure = true) {
  if (ensure) ensureCatalogs(root);
  const categories = fs.existsSync(join(root, "categories.json"))
    ? terms(readJson(join(root, "categories.json")).categories, "分類")
    : [];
  const tags = fs.existsSync(join(root, "tags.json"))
    ? terms(readJson(join(root, "tags.json")).tags, "標籤")
    : [];
  const menus = fs.existsSync(join(root, "menus.json"))
    ? menusOf(readJson(join(root, "menus.json")).menus)
    : [];
  return { categories, tags, menus };
}
export function ensureCatalogs(root: string) {
  workspace(root);
  const posts = list(root);
  if (!fs.existsSync(join(root, "categories.json"))) {
    const used: string[] = [];
    const categories = [
      ...new Set(posts.map((p) => p.category?.trim()).filter(Boolean)),
    ].map((name) => {
      const slug = uniqueSlug(name!, used);
      used.push(slug);
      return { id: randomUUID(), name: name!, slug };
    });
    writeJson(join(root, "categories.json"), { categories });
  }
  if (!fs.existsSync(join(root, "tags.json"))) {
    const used: string[] = [];
    const tags = [
      ...new Set(posts.flatMap((p) => splitTags(p.tags))),
    ].map((name) => {
      const slug = uniqueSlug(name, used);
      used.push(slug);
      return { id: randomUUID(), name, slug };
    });
    writeJson(join(root, "tags.json"), { tags });
  }
  if (!fs.existsSync(join(root, "menus.json"))) {
    writeJson(join(root, "menus.json"), {
      menus: [
        { id: randomUUID(), name: "首頁", link: "index.html" },
        ...posts
          .filter((p) => p.page)
          .map((p) => ({
            id: randomUUID(),
            name: p.title,
            link: p.slug + ".html",
          })),
      ],
    });
  }
}
function saveTerms(root: string, file: string, key: string, items: Term[]) {
  writeJson(join(root, file), { [key]: terms(items, key === "categories" ? "分類" : "標籤") });
}
export function rememberPostTerms(root: string, category = "", tags = "") {
  ensureCatalogs(root);
  const current = loadCatalogs(root, false);
  const nextCats = [...current.categories];
  const nextTags = [...current.tags];
  if (category.trim() && !nextCats.some((c) => c.name === category.trim())) {
    nextCats.push({
      id: randomUUID(),
      name: category.trim(),
      slug: uniqueSlug(
        category,
        nextCats.map((c) => c.slug),
      ),
    });
    saveTerms(root, "categories.json", "categories", nextCats);
  }
  let changed = false;
  for (const name of splitTags(tags)) {
    if (!nextTags.some((t) => t.name === name)) {
      nextTags.push({
        id: randomUUID(),
        name,
        slug: uniqueSlug(
          name,
          nextTags.map((t) => t.slug),
        ),
      });
      changed = true;
    }
  }
  if (changed) saveTerms(root, "tags.json", "tags", nextTags);
}
function rewritePosts(
  root: string,
  edit: (post: ReturnType<typeof list>[number]) => ReturnType<typeof list>[number] | undefined,
) {
  for (const post of list(root)) {
    const next = edit(post);
    if (next) save(root, next);
  }
}
export function saveCategory(root: string, input: Partial<Term> & { name: string }) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).categories;
  const name = input.name.trim();
  requireValid(name && name.length <= 80, "請填寫分類名稱");
  const slug = (input.slug?.trim() || slugify(name)).toLowerCase();
  requireValid(slugOk.test(slug), "請使用可用的分類網址代稱");
  const prior = items.find((x) => x.id === input.id);
  requireValid(!input.id || prior, "找不到分類");
  requireValid(
    !items.some(
      (x) =>
        x.id !== prior?.id &&
        (x.name.toLowerCase() === name.toLowerCase() ||
          x.slug.toLowerCase() === slug),
    ),
    "分類名稱或網址代稱重複",
  );
  const next = prior
    ? items.map((x) => (x.id === prior.id ? { ...x, name, slug } : x))
    : [...items, { id: randomUUID(), name, slug }];
  saveTerms(root, "categories.json", "categories", next);
  if (prior && prior.name !== name)
    rewritePosts(root, (post) =>
      post.category === prior.name ? { ...post, category: name } : undefined,
    );
  return loadCatalogs(root, false).categories;
}
export function deleteCategory(root: string, id: string) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).categories;
  const prior = items.find((x) => x.id === id);
  requireValid(prior, "找不到分類");
  saveTerms(
    root,
    "categories.json",
    "categories",
    items.filter((x) => x.id !== id),
  );
  rewritePosts(root, (post) =>
    post.category === prior.name ? { ...post, category: "" } : undefined,
  );
  return loadCatalogs(root, false).categories;
}
export function sortCategories(root: string, ids: string[]) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).categories;
  requireValid(
    ids.length === items.length && ids.every((id) => items.some((x) => x.id === id)),
    "分類排序無效",
  );
  saveTerms(
    root,
    "categories.json",
    "categories",
    ids.map((id) => items.find((x) => x.id === id)!),
  );
  return loadCatalogs(root, false).categories;
}
export function saveTag(root: string, input: Partial<Term> & { name: string }) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).tags;
  const name = input.name.trim();
  requireValid(name && name.length <= 80, "請填寫標籤名稱");
  const slug = (input.slug?.trim() || slugify(name)).toLowerCase();
  requireValid(slugOk.test(slug), "請使用可用的標籤網址代稱");
  const prior = items.find((x) => x.id === input.id);
  requireValid(!input.id || prior, "找不到標籤");
  requireValid(
    !items.some(
      (x) =>
        x.id !== prior?.id &&
        (x.name.toLowerCase() === name.toLowerCase() ||
          x.slug.toLowerCase() === slug),
    ),
    "標籤名稱或網址代稱重複",
  );
  const next = prior
    ? items.map((x) => (x.id === prior.id ? { ...x, name, slug } : x))
    : [...items, { id: randomUUID(), name, slug }];
  saveTerms(root, "tags.json", "tags", next);
  if (prior && prior.name !== name)
    rewritePosts(root, (post) => {
      const tags = splitTags(post.tags);
      if (!tags.includes(prior.name)) return;
      return {
        ...post,
        tags: joinTags(tags.map((t) => (t === prior.name ? name : t))),
      };
    });
  return loadCatalogs(root, false).tags;
}
export function deleteTag(root: string, id: string) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).tags;
  const prior = items.find((x) => x.id === id);
  requireValid(prior, "找不到標籤");
  saveTerms(
    root,
    "tags.json",
    "tags",
    items.filter((x) => x.id !== id),
  );
  rewritePosts(root, (post) => {
    const tags = splitTags(post.tags);
    if (!tags.includes(prior.name)) return;
    return { ...post, tags: joinTags(tags.filter((t) => t !== prior.name)) };
  });
  return loadCatalogs(root, false).tags;
}
export function sortTags(root: string, ids: string[]) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).tags;
  requireValid(
    ids.length === items.length && ids.every((id) => items.some((x) => x.id === id)),
    "標籤排序無效",
  );
  saveTerms(
    root,
    "tags.json",
    "tags",
    ids.map((id) => items.find((x) => x.id === id)!),
  );
  return loadCatalogs(root, false).tags;
}
export function saveMenu(
  root: string,
  input: Partial<MenuItem> & { name: string; link: string },
) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).menus;
  const name = input.name.trim();
  const link = input.link.trim();
  requireValid(name && name.length <= 80, "請填寫選單名稱");
  requireLink(root, link);
  const prior = items.find((x) => x.id === input.id);
  requireValid(!input.id || prior, "找不到選單");
  const next = prior
    ? items.map((x) => (x.id === prior.id ? { ...x, name, link } : x))
    : [...items, { id: randomUUID(), name, link }];
  writeJson(join(root, "menus.json"), { menus: menusOf(next) });
  return loadCatalogs(root, false).menus;
}
export function deleteMenu(root: string, id: string) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).menus;
  requireValid(
    items.some((x) => x.id === id),
    "找不到選單",
  );
  writeJson(join(root, "menus.json"), {
    menus: items.filter((x) => x.id !== id),
  });
  return loadCatalogs(root, false).menus;
}
export function sortMenus(root: string, ids: string[]) {
  ensureCatalogs(root);
  const items = loadCatalogs(root, false).menus;
  requireValid(
    ids.length === items.length && ids.every((id) => items.some((x) => x.id === id)),
    "選單排序無效",
  );
  writeJson(join(root, "menus.json"), {
    menus: ids.map((id) => items.find((x) => x.id === id)!),
  });
  return loadCatalogs(root, false).menus;
}
