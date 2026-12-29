import * as fs from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { Problem, requireValid } from "./store";

const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function inside(root: string, target: string) {
  const rel = relative(root, target);
  return rel === "" || (!rel.startsWith(".." + sep) && rel !== ".." && !isAbsolute(rel));
}

export function cleanRel(rel: string) {
  requireValid(typeof rel === "string" && rel.length > 0 && rel.length <= 400, "路徑無效");
  requireValid(!rel.includes("\0") && !isAbsolute(rel), "路徑無效");
  const parts = rel.split(/[\\/]/).filter((p) => p && p !== ".");
  requireValid(parts.length > 0 && parts.every((p) => p !== ".." && !reserved.test(p.split(".")[0])), "路徑越界或使用保留名");
  requireValid(parts.every((p) => !p.startsWith(".") || p === ".folio"), "不接受隱藏路徑");
  return parts.join("/");
}

export function resolveSafe(root: string, rel: string) {
  const cleaned = cleanRel(rel);
  const full = resolve(root, cleaned);
  requireValid(inside(root, full), "路徑越界");
  let cursor = root;
  for (const part of cleaned.split("/")) {
    cursor = join(cursor, part);
    if (!fs.existsSync(cursor)) break;
    const stat = fs.lstatSync(cursor);
    requireValid(!stat.isSymbolicLink(), "不接受符號連結");
  }
  return { rel: cleaned, full };
}

export function ensureParent(full: string) {
  fs.mkdirSync(dirname(full), { recursive: true });
}

export function uniqueName(dir: string, name: string) {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
  const stem = ext ? name.slice(0, -ext.length) : name;
  let next = name;
  let i = 2;
  while (fs.existsSync(join(dir, next))) next = stem + "-" + i++ + ext;
  return next;
}

export function assertName(name: string) {
  requireValid(
    typeof name === "string" &&
      name.trim() === name &&
      name.length > 0 &&
      name.length <= 180 &&
      !/[\\/:*?"<>|]/.test(name) &&
      name !== "." &&
      name !== ".." &&
      !reserved.test(name.split(".")[0]),
    "名稱無效",
  );
  return name;
}

export function folioDir(root: string) {
  return join(root, ".folio");
}

export { basename, dirname, join };
export { Problem };
