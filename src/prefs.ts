import * as fs from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { uuid, requireValid, Problem } from "./store";
export type Recent = { path: string; siteId: string };
export function recentFile(userData: string) {
  return join(userData, "recent.json");
}
export function readRecent(userData: string): Recent | undefined {
  const file = recentFile(userData);
  if (!fs.existsSync(file)) return;
  const stat = fs.lstatSync(file);
  requireValid(
    stat.isFile() && stat.nlink === 1 && stat.size <= 65536,
    "最近站點紀錄損壞",
  );
  let data: { path?: unknown; siteId?: unknown };
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    throw new Problem("最近站點紀錄損壞");
  }
  requireValid(
    data &&
      typeof data.path === "string" &&
      data.path &&
      typeof data.siteId === "string" &&
      uuid.test(data.siteId),
    "最近站點紀錄損壞",
  );
  return { path: data.path, siteId: data.siteId };
}
export function writeRecent(userData: string, recent: Recent) {
  requireValid(
    typeof recent.path === "string" &&
      recent.path &&
      uuid.test(recent.siteId),
    "最近站點紀錄無效",
  );
  fs.mkdirSync(userData, { recursive: true, mode: 0o700 });
  const file = recentFile(userData);
  const tmp = file + "." + randomUUID();
  fs.writeFileSync(tmp, JSON.stringify(recent), { flag: "wx", mode: 0o600 });
  fs.renameSync(tmp, file);
}
