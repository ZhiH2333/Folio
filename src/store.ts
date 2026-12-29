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
  const raw = read(file, 65536).toString();
  const { version, id, title, theme = "blue", description = "" } = JSON.parse(raw);
  requireValid(theme === "blue" || theme === "forest", "不支援此主題");
  requireValid(
    version === 1 &&
      typeof id === "string" &&
      uuid.test(id) &&
      typeof title === "string" &&
      title.trim() &&
      typeof description === "string" &&
      description.length <= 300,
    "不支援此站點格式",
  );
  return {
    id: id as string,
    title,
    root,
    theme: theme as string,
    description,
    raw,
  };
}
export function mediaName(name: string) {
  requireValid(
    /^[\p{L}\p{N}_ -]+\.(png|jpg|jpeg|webp|gif)$/u.test(name) &&
      !name.includes(".."),
    "圖片路徑無效",
  );
  return name;
}
export function listMedia(root: string) {
  workspace(root);
  return fs
    .readdirSync(join(root, "media"))
    .filter((name) => /\.(png|jpg|jpeg|webp|gif)$/i.test(name))
    .map((name) => {
      mediaName(name);
      const data = read(join(root, "media", name), 20000000);
      const ext = imageType(data);
      return {
        name,
        path: "media/" + name,
        preview:
          "data:image/" +
          (ext === "jpg" ? "jpeg" : ext) +
          ";base64," +
          data.toString("base64"),
      };
    });
}
export function deleteMedia(root: string, name: string, posts: { title: string; body: string }[]) {
  mediaName(name);
  const used = posts.filter((p) => p.body.includes("media/" + name));
  requireValid(
    !used.length,
    "圖片仍被引用：" + used.map((p) => p.title).join("、"),
  );
  const file = join(root, "media", name);
  read(file, 20000000);
  fs.unlinkSync(file);
}
export function importImage(root: string, path: string) {
  workspace(root);
  const data = read(path, 20000000);
  const ext = imageType(data);
  const file = randomUUID() + "." + ext;
  fs.writeFileSync(join(root, "media", file), data, {
    flag: "wx",
    flush: true,
  });
  return "media/" + file;
}
export function imageType(data: Buffer) {
  const magic = data.subarray(0, 12).toString("hex");
  if (magic.startsWith("89504e470d0a1a0a")) return "png";
  if (magic.startsWith("ffd8ff")) return "jpg";
  if (/^47494638(37|39)61/.test(magic)) return "gif";
  if (/^52494646.{8}57454250/.test(magic)) return "webp";
  throw new Problem("請選 PNG、JPEG、GIF 或 WebP 圖片");
}
export function settings(
  site: ReturnType<typeof workspace>,
  title: string,
  theme: string,
  description = site.description,
) {
  requireValid(
    typeof title === "string" &&
      title.trim() &&
      title.length <= 150 &&
      ["blue", "forest"].includes(theme) &&
      typeof description === "string" &&
      description.length <= 300,
    "請檢查站名與主題",
  );
  const file = join(site.root, "site.json");
  const old = read(file, 65536);
  requireValid(old.toString() === site.raw, "設定已變更，請重開站點");
  const tmp = file + "." + randomUUID();
  const config = JSON.parse(site.raw);
  requireValid(
    Object.keys(config).every((k) =>
      ["title", "theme", "version", "id", "description"].includes(k),
    ),
    "未知設定，已停止寫入",
  );
  fs.writeFileSync(
    tmp,
    JSON.stringify({ ...config, title, theme, description }),
    {
      flag: "wx",
      flush: true,
    },
  );
  fs.writeFileSync(tmp + ".bak", old, { flag: "wx", flush: true });
  requireValid(read(file).equals(old), "設定衝突");
  fs.renameSync(tmp, file);
  return workspace(site.root);
}
