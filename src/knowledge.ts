import { listMarkdown, loadNote } from "./vault";
import type { Note } from "./notes";

export type Heading = { level: number; text: string; slug: string };
export type LinkRef = { from: string; to: string; raw: string; kind: "wiki" | "md" };
export type IndexDoc = {
  path: string;
  title: string;
  tags: string[];
  headings: Heading[];
  links: LinkRef[];
  words: number;
  publish: boolean;
  draft: boolean;
  text: string;
};
export type KnowledgeIndex = {
  built: string;
  docs: IndexDoc[];
  backlinks: Record<string, string[]>;
  unresolved: LinkRef[];
};

export function headingsOf(body: string): Heading[] {
  return [...body.matchAll(/^(#{1,6})\s+(.+)$/gm)].map((m) => ({
    level: m[1].length,
    text: m[2].trim(),
    slug: m[2]
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, ""),
  }));
}

export function linksOf(path: string, body: string): LinkRef[] {
  const wiki = [...body.matchAll(/!?\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g)].map((m) => ({
    from: path,
    to: m[1].trim(),
    raw: m[0],
    kind: "wiki" as const,
  }));
  const md = [...body.matchAll(/(?<!!)\[[^\]]*\]\(([^)]+)\)/g)]
    .map((m) => m[1].trim())
    .filter((href) => href && !/^[a-z]+:/i.test(href) && !href.startsWith("#"))
    .map((href) => ({ from: path, to: decodeURIComponent(href.split("#")[0]), raw: href, kind: "md" as const }));
  return [...wiki, ...md];
}

function resolveLink(docs: IndexDoc[], target: string) {
  const clean = target.replace(/\.md$/i, "").replace(/^\.\//, "");
  return (
    docs.find((d) => d.path === target || d.path === clean + ".md") ||
    docs.find((d) => d.path.replace(/\.md$/i, "") === clean) ||
    docs.find((d) => d.title === target || d.title === clean) ||
    docs.find((d) => d.path.split("/").pop()?.replace(/\.md$/i, "") === clean)
  );
}

export function buildIndex(root: string): KnowledgeIndex {
  const docs = listMarkdown(root).map((path) => {
    const note = loadNote(root, path);
    return toDoc(note);
  });
  const backlinks: Record<string, string[]> = {};
  const unresolved: LinkRef[] = [];
  for (const doc of docs) {
    for (const link of doc.links) {
      const hit = resolveLink(docs, link.to);
      if (!hit) unresolved.push(link);
      else {
        backlinks[hit.path] ??= [];
        if (!backlinks[hit.path].includes(doc.path)) backlinks[hit.path].push(doc.path);
      }
    }
  }
  return { built: new Date().toISOString(), docs, backlinks, unresolved };
}

function toDoc(note: Note): IndexDoc {
  return {
    path: note.path,
    title: note.title,
    tags: note.tags,
    headings: headingsOf(note.body),
    links: linksOf(note.path, note.body),
    words: note.body.replace(/\s+/g, "").length,
    publish: note.publish,
    draft: note.draft,
    text: note.title + "\n" + note.body,
  };
}

export function searchIndex(index: KnowledgeIndex, query: string) {
  const q = query.trim();
  if (!q) return [];
  let regex: RegExp | undefined;
  const slash = /^\/(.+)\/([gimsuy]*)$/.exec(q);
  if (slash) regex = new RegExp(slash[1], slash[2].includes("i") ? slash[2] : slash[2] + "i");
  const tag = /^tag:(.+)$/i.exec(q);
  const file = /^file:(.+)$/i.exec(q);
  return index.docs
    .map((doc) => {
      let score = 0;
      if (tag) score = doc.tags.some((t) => t.toLowerCase().includes(tag[1].replace(/^#/, "").toLowerCase())) ? 5 : 0;
      else if (file) score = doc.path.toLowerCase().includes(file[1].toLowerCase()) ? 5 : 0;
      else if (regex) score = regex.test(doc.text) || regex.test(doc.path) ? 4 : 0;
      else {
        const hay = (doc.path + "\n" + doc.text + "\n" + doc.tags.join(" ")).toLowerCase();
        const needle = q.toLowerCase();
        if (doc.title.toLowerCase().includes(needle)) score += 4;
        if (doc.path.toLowerCase().includes(needle)) score += 3;
        if (hay.includes(needle)) score += 2;
      }
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.doc.path.localeCompare(b.doc.path))
    .map((x) => x.doc);
}

export function rewriteLinks(raw: string, fromTitle: string, toTitle: string, fromPath: string, toPath: string) {
  const fromBase = fromPath.replace(/\.md$/i, "");
  const toBase = toPath.replace(/\.md$/i, "");
  return raw
    .replaceAll("[[" + fromTitle, "[[" + toTitle)
    .replaceAll("[[" + fromBase, "[[" + toBase)
    .replaceAll("(" + fromPath + ")", "(" + toPath + ")")
    .replaceAll("(" + fromBase + ")", "(" + toBase + ")");
}
