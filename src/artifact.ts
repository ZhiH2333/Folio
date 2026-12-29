import { readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { folder, read, requireValid, uuid, imageType } from "./store";
export function manifest(dir: string, files: string[]) {
  folder(dir);
  const actual = readdirSync(dir)
    .flatMap((name) => {
      if (name !== "media") return [name];
      folder(join(dir, name));
      return readdirSync(join(dir, name)).map((f) => "media/" + f);
    })
    .sort();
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
    } else
      requireValid(
        file === "index.html" ||
          (file.endsWith(".html") && uuid.test(file.slice(0, -5))),
        "不允許此輸出",
      );
    return {
      file,
      bytes: data.length,
      sha256: createHash("sha256").update(data).digest("hex"),
    };
  });
}
