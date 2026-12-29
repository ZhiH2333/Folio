import * as fs from "node:fs";
import { join, basename } from "node:path";
import { randomUUID } from "node:crypto";
export class Problem extends Error {}
export function requireValid(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Problem(reason);
}
export function folder(p: string) {
  requireValid(
    fs.lstatSync(p).isDirectory() && fs.realpathSync(p) === p,
    "請使用實體資料夾",
  );
}
export function read(p: string, max = 5000000) {
  const stat = fs.lstatSync(p);
  requireValid(
    stat.isFile() && stat.nlink === 1 && stat.size <= max,
    "文件過大或含連結",
  );
  return fs.readFileSync(p);
}
export const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export function workspace(root: string, create = false) {
  folder(root);
  const file = join(root, "site.json");
  if (create) {
    requireValid(!fs.readdirSync(root).length, "請選擇空資料夾");
    for (const name of ["posts", "media"]) fs.mkdirSync(join(root, name));
    fs.writeFileSync(
      file,
      JSON.stringify({ version: 1, id: randomUUID(), title: basename(root) }),
      { flag: "wx", flush: true },
    );
  }
  for (const name of ["posts", "media"]) folder(join(root, name));
  const { version, id, title } = JSON.parse(read(file, 65536).toString());
  requireValid(
    version === 1 &&
      typeof id === "string" &&
      uuid.test(id) &&
      typeof title === "string" &&
      title.trim(),
    "不支援此站點格式",
  );
  return { id: id as string, title, root };
}
