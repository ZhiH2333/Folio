import { parse, stringify } from "yaml";
import { createHash } from "node:crypto";
import { requireValid } from "./store";

export type Frontmatter = Record<string, unknown>;
export type Note = {
  path: string;
  title: string;
  body: string;
  raw: string;
  meta: Frontmatter;
  revision: string;
  tags: string[];
  publish: boolean;
  draft: boolean;
  slug: string;
};

const fence = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function splitNote(raw: string) {
  const match = fence.exec(raw);
  if (!match) return { meta: {} as Frontmatter, body: raw, hadFence: false };
  const parsed = parse(match[1], { maxAliasCount: 0, schema: "core" });
  requireValid(parsed == null || (typeof parsed === "object" && !Array.isArray(parsed)), "檔頭必須是物件");
  return { meta: (parsed ?? {}) as Frontmatter, body: raw.slice(match[0].length), hadFence: true };
}

export function joinNote(meta: Frontmatter, body: string) {
  const keys = Object.keys(meta);
  if (!keys.length) return body;
  return "---\n" + stringify(meta) + "---\n" + body;
}

function asTags(meta: Frontmatter, body: string) {
  const fromMeta = meta.tags;
  const tags = new Set<string>();
  if (typeof fromMeta === "string")
    fromMeta
      .split(/[、,]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => tags.add(t.replace(/^#/, "")));
  if (Array.isArray(fromMeta))
    fromMeta.filter((t) => typeof t === "string").forEach((t) => tags.add(String(t).replace(/^#/, "")));
  for (const match of body.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gu)) {
    if (!/^\d+$/.test(match[2])) tags.add(match[2]);
  }
  return [...tags];
}

export function readNote(path: string, raw: string): Note {
  const { meta, body } = splitNote(raw);
  const file = path.split("/").pop() || path;
  const title =
    (typeof meta.title === "string" && meta.title.trim()) || file.replace(/\.md$/i, "");
  const slug =
    (typeof meta.slug === "string" && meta.slug.trim()) ||
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") ||
    "note";
  return {
    path,
    title,
    body,
    raw,
    meta,
    revision: createHash("sha256").update(raw).digest("hex"),
    tags: asTags(meta, body),
    publish: meta.publish === true,
    draft: meta.draft === true,
    slug,
  };
}

export function withMeta(note: Note, patch: Frontmatter, body = note.body) {
  const meta = { ...note.meta, ...patch };
  for (const [key, value] of Object.entries(patch)) if (value === undefined) delete meta[key];
  return joinNote(meta, body);
}
