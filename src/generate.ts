import MarkdownIt from "markdown-it";
import { join } from "node:path";
import * as fs from "node:fs";
import { workspace, requireValid } from "./store";
export const md = new MarkdownIt({ html: false });
export const escape = md.utils.escapeHtml;
export function page(title: string, content: string) {
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>body{max-width:41rem;margin:9vh auto;padding:0 6%;font:18px/1.9 Georgia,serif;color:#203043;overflow-wrap:anywhere}a{color:#1459a6}img{max-width:100%}pre{overflow:auto;background:#eff4f7;padding:1em}h1{line-height:1.3}</style><main><h1>${escape(title)}</h1>${content}</main></html>`;
}
export function generate(root: string, parent: string) {
  const site = workspace(root);
  requireValid(
    fs.realpathSync(parent) === parent &&
      !parent.startsWith(root + "/") &&
      root !== parent,
    "請選站點外的輸出位置",
  );
  const dir = fs.mkdtempSync(join(parent, "folio-"));
  const files = ["index.html"];
  fs.writeFileSync(join(dir, "index.html"), page(site.title, ""), {
    flag: "wx",
  });
  return { dir, files };
}
