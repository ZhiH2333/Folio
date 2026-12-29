import { readdirSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { folder, read, requireValid, uuid, imageType } from "./store";
import { slugOk } from "./catalog";
function walk(dir: string, prefix = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    const rel = prefix + name;
    if (lstatSync(full).isDirectory()) {
      requireValid(
        !prefix && ["media", "category", "tag"].includes(name),
        "不允許此輸出",
      );
      folder(full);
      return walk(full, rel + "/");
    }
    return [rel];
  });
}
function allowedHtml(file: string) {
  if (["index.html", "categories.html", "tags.html"].includes(file)) return true;
  if (file.endsWith(".html") && uuid.test(file.slice(0, -5))) return true;
  const nested = /^(category|tag)\/([^/]+)\.html$/.exec(file);
  return !!nested && slugOk.test(nested[2]);
}
export function manifest(dir: string, files: string[]) {
  folder(dir);
  const actual = walk(dir).sort();
  requireValid(
    actual.includes("index.html") &&
      JSON.stringify(actual) === JSON.stringify([...files].sort()),
    "網站目錄有額外或缺失檔案，請重新生成",
  );
  return actual.map((file) => {
    const data = read(join(dir, file), 30000000);
    if (file.startsWith("media/")) {
      const ext = file.split(".").pop();
      requireValid(
        imageType(data) === (ext === "jpeg" ? "jpg" : ext),
        "圖片格式或副檔名不符",
      );
    } else requireValid(allowedHtml(file), "不允許此輸出");
    return {
      file,
      bytes: data.length,
      sha256: createHash("sha256").update(data).digest("hex"),
    };
  });
}
