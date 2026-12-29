import { createHash } from "node:crypto";
import { manifest } from "./artifact";
import { requireValid } from "./store";
import { Worker } from "node:worker_threads";
import { createServer } from "node:http";
import { join, extname } from "node:path";
import { randomUUID } from "node:crypto";
import { read, Problem, folder } from "./store";
type Output = {
  dir: string;
  files: string[];
  manifest: ReturnType<typeof manifest>;
};
export function build(root: string, parent: string) {
  return new Promise<Output>((resolve, reject) => {
    const w = new Worker(join(__dirname, "worker.cjs"), {
      workerData: { root, parent },
    });
    w.once("message", (r) =>
      r.error ? reject(new Problem(r.error)) : resolve(r),
    );
    w.once("error", reject);
    w.once("exit", () => reject(new Problem("生成程序中止")));
  });
}
export async function serve({ dir, files, manifest: expected }: Output) {
  const prefix = "/" + randomUUID() + "/";
  let host = "";
  const server = createServer((req, res) => {
    try {
      if (
        req.headers.host !== host ||
        !["GET", "HEAD"].includes(req.method || "") ||
        !req.url?.startsWith(prefix)
      )
        throw Error();
      const file =
        decodeURIComponent(req.url.slice(prefix.length)) || "index.html";
      if (!files.includes(file)) throw Error();
      folder(dir);
      if (file.includes("/")) folder(join(dir, "media"));
      const bytes = read(join(dir, file), 30000000);
      requireValid(
        expected.find((x) => x.file === file)?.sha256 ===
          createHash("sha256").update(bytes).digest("hex"),
        "產物變更",
      );
      const ext = extname(file).slice(1);
      const types: Record<string, string> = {
        html: "text/html; charset=utf-8",
        xml: "application/xml; charset=utf-8",
        txt: "text/plain; charset=utf-8",
        json: "application/json; charset=utf-8",
      };
      res.writeHead(200, {
        "Content-Type": types[ext] || "image/" + (ext === "jpg" ? "jpeg" : ext),
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      });
      res.end(bytes);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise<void>((ok, fail) => {
    server.once("error", fail);
    server.listen(0, "127.0.0.1", ok);
  });
  const addr = server.address();
  if (!addr || typeof addr === "string") throw Error();
  host = "127.0.0.1:" + addr.port;
  return {
    verify() {
      requireValid(
        JSON.stringify(manifest(dir, files)) === JSON.stringify(expected),
        "輸出已變動，請重新生成",
      );
      return dir;
    },
    url: "http://" + host + prefix,
    stop: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}
