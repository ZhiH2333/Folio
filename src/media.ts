import * as fs from "node:fs";
import { join } from "node:path";
import { folder, requireValid } from "./store";
import { listMarkdown, loadNote } from "./vault";
import { resolveSafe } from "./paths";

export function listMedia(root: string) {
  const dir = join(root, "media");
  if (!fs.existsSync(dir)) return [];
  folder(dir);
  const notes = listMarkdown(root).map((path) => loadNote(root, path));
  return fs
    .readdirSync(dir)
    .filter((name) => !name.startsWith("."))
    .map((name) => {
      const path = "media/" + name;
      const refs = notes.filter((n) => n.raw.includes(path) || n.raw.includes(name)).map((n) => n.path);
      return { path, refs };
    });
}

export function deleteMedia(root: string, rel: string, force = false) {
  const item = listMedia(root).find((m) => m.path === rel);
  requireValid(item, "找不到媒體");
  requireValid(force || item.refs.length === 0, "仍被文件引用：" + item.refs.join("、"));
  const { full } = resolveSafe(root, rel);
  fs.unlinkSync(full);
  return listMedia(root);
}
