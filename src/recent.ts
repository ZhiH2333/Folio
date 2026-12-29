import * as fs from "node:fs";
import { join } from "node:path";
import { requireValid } from "./store";

export type RecentItem = { root: string; id: string; title: string; kind: "v1" | "v2"; at: string };

export function readRecent(userData: string): RecentItem[] {
  const file = join(userData, "recent.json");
  if (!fs.existsSync(file)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(data) ? data.filter((x) => x && typeof x.root === "string") : [];
  } catch {
    return [];
  }
}

export function remember(userData: string, item: Omit<RecentItem, "at">) {
  const next = [{ ...item, at: new Date().toISOString() }, ...readRecent(userData).filter((x) => x.root !== item.root)].slice(0, 12);
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(join(userData, "recent.json"), JSON.stringify(next, null, 2));
  return next;
}

export function lastRoot(userData: string) {
  return readRecent(userData)[0]?.root;
}

export function assertRecent(item: RecentItem) {
  requireValid(item.root && item.id, "最近工作區無效");
}
