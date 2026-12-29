import * as fs from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { basename, join } from "node:path";
import { folder, read, requireValid, workspace } from "./store";
import { assertName, cleanRel, ensureParent, folioDir, resolveSafe, uniqueName } from "./paths";
import { readNote, type Note } from "./notes";

export type TreeNode = {
  name: string;
  path: string;
  kind: "file" | "dir";
  children?: TreeNode[];
};

export type Vault = {
  kind: "v1" | "v2";
  id: string;
  title: string;
  root: string;
};

const skip = new Set([".folio", ".git", "node_modules"]);

function writeAtomic(file: string, data: string | Buffer) {
  const tmp = file + "." + randomUUID();
  fs.writeFileSync(tmp, data, { flag: "wx", flush: true, mode: 0o600 });
  fs.renameSync(tmp, file);
}

export function detect(root: string): "v1" | "v2" | "folder" {
  folder(root);
  const v2 = join(folioDir(root), "workspace.json");
  const v1 = join(root, "site.json");
  if (fs.existsSync(v2)) return "v2";
  if (fs.existsSync(v1)) return "v1";
  return "folder";
}

export function createVault(root: string, title?: string): Vault {
  folder(root);
  requireValid(detect(root) === "folder", "此資料夾已是工作空間或舊版站點");
  requireValid(!fs.readdirSync(root).some((n) => !n.startsWith(".")), "請選擇空資料夾，或改用開啟既有資料夾");
  fs.mkdirSync(folioDir(root), { recursive: true });
  fs.mkdirSync(join(root, "media"), { recursive: true });
  fs.mkdirSync(join(folioDir(root), "trash"), { recursive: true });
  fs.mkdirSync(join(folioDir(root), "history"), { recursive: true });
  const vault = {
    version: 2,
    id: randomUUID(),
    title: (title || basename(root)).trim() || "Folio",
    created: new Date().toISOString(),
  };
  writeAtomic(join(folioDir(root), "workspace.json"), JSON.stringify(vault, null, 2));
  const welcome = join(root, "歡迎.md");
  if (!fs.existsSync(welcome))
    writeAtomic(
      welcome,
      "---\ntitle: 歡迎\npublish: false\n---\n這是本地知識工作空間。內容預設不會發布。\n",
    );
  return openVault(root);
}

export function adoptFolder(root: string): Vault {
  folder(root);
  const kind = detect(root);
  if (kind === "v2" || kind === "v1") return openVault(root);
  fs.mkdirSync(folioDir(root), { recursive: true });
  fs.mkdirSync(join(folioDir(root), "trash"), { recursive: true });
  fs.mkdirSync(join(folioDir(root), "history"), { recursive: true });
  if (!fs.existsSync(join(root, "media"))) fs.mkdirSync(join(root, "media"));
  writeAtomic(
    join(folioDir(root), "workspace.json"),
    JSON.stringify(
      {
        version: 2,
        id: randomUUID(),
        title: basename(root),
        created: new Date().toISOString(),
        adopted: true,
      },
      null,
      2,
    ),
  );
  return openVault(root);
}

export function openVault(root: string): Vault {
  folder(root);
  const kind = detect(root);
  if (kind === "v1") {
    const site = workspace(root);
    return { kind: "v1", id: site.id, title: site.title, root };
  }
  requireValid(kind === "v2", "不是 Folio 工作空間");
  const raw = read(join(folioDir(root), "workspace.json"), 65536).toString();
  const data = JSON.parse(raw);
  requireValid(data.version === 2 && typeof data.id === "string" && typeof data.title === "string", "工作空間格式錯誤");
  return { kind: "v2", id: data.id, title: data.title, root };
}

function walk(root: string, rel = ""): TreeNode[] {
  const dir = rel ? join(root, rel) : root;
  folder(dir);
  return fs
    .readdirSync(dir)
    .filter((name) => !skip.has(name) && !name.startsWith("."))
    .sort((a, b) => a.localeCompare(b, "zh-Hant"))
    .flatMap((name): TreeNode[] => {
      const path = rel ? rel + "/" + name : name;
      const full = join(root, path);
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) return [];
      if (stat.isDirectory()) return [{ name, path, kind: "dir", children: walk(root, path) }];
      if (stat.isFile() && stat.nlink === 1) return [{ name, path, kind: "file" }];
      return [];
    });
}

export function listTree(root: string) {
  openVault(root);
  return walk(root);
}

export function listMarkdown(root: string) {
  const out: string[] = [];
  const visit = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      if (node.kind === "dir") visit(node.children || []);
      else if (/\.md$/i.test(node.path)) out.push(node.path);
    }
  };
  visit(listTree(root));
  return out;
}

export function loadNote(root: string, rel: string): Note {
  const { full, rel: path } = resolveSafe(root, rel);
  requireValid(/\.md$/i.test(path), "只能開啟 Markdown");
  return readNote(path, read(full).toString("utf8"));
}

export function saveNote(root: string, rel: string, raw: string, revision?: string) {
  const vault = openVault(root);
  requireValid(vault.kind === "v2", "舊版站點請用原保存流程");
  const { full, rel: path } = resolveSafe(root, rel);
  requireValid(/\.md$/i.test(path), "只能保存 Markdown");
  requireValid(typeof raw === "string" && Buffer.byteLength(raw) <= 5000000, "內容過大");
  const exists = fs.existsSync(full);
  if (exists) {
    const current = read(full);
    if (revision) requireValid(createHash("sha256").update(current).digest("hex") === revision, "磁碟內容已變更，請重新開啟或另存");
    const hist = join(folioDir(root), "history", path.replace(/[\\/]/g, "__") + "." + Date.now() + ".bak");
    ensureParent(hist);
    fs.writeFileSync(hist, current, { flag: "wx", flush: true });
  } else ensureParent(full);
  writeAtomic(full, raw);
  const actual = read(full).toString("utf8");
  requireValid(actual === raw, "請核對保存結果");
  return readNote(path, actual);
}

export function createMarkdown(root: string, rel: string, raw?: string) {
  const { full, rel: path } = resolveSafe(root, rel.endsWith(".md") ? rel : rel + ".md");
  requireValid(!fs.existsSync(full), "檔案已存在");
  ensureParent(full);
  const title = basename(path).replace(/\.md$/i, "");
  return saveNote(root, path, raw ?? "---\ntitle: " + title + "\npublish: false\n---\n");
}

export function createFolder(root: string, rel: string) {
  const { full } = resolveSafe(root, rel);
  requireValid(!fs.existsSync(full), "資料夾已存在");
  fs.mkdirSync(full, { recursive: false });
  return listTree(root);
}

export function renameEntry(root: string, from: string, to: string) {
  const src = resolveSafe(root, from);
  const destName = assertName(to.includes("/") ? to.split("/").pop()! : to);
  const destRel = cleanRel((src.rel.includes("/") ? src.rel.slice(0, src.rel.lastIndexOf("/") + 1) : "") + destName);
  const dest = resolveSafe(root, destRel);
  requireValid(fs.existsSync(src.full), "來源不存在");
  requireValid(!fs.existsSync(dest.full), "目標已存在");
  fs.renameSync(src.full, dest.full);
  return { from: src.rel, to: dest.rel, tree: listTree(root) };
}

export function moveEntry(root: string, from: string, toDir: string) {
  const src = resolveSafe(root, from);
  const dir = toDir ? resolveSafe(root, toDir) : { full: root, rel: "" };
  requireValid(fs.existsSync(src.full), "來源不存在");
  if (toDir) requireValid(fs.lstatSync(dir.full).isDirectory(), "目標不是資料夾");
  const destRel = (dir.rel ? dir.rel + "/" : "") + basename(src.rel);
  const dest = resolveSafe(root, destRel);
  requireValid(!fs.existsSync(dest.full), "目標已存在");
  fs.renameSync(src.full, dest.full);
  return { from: src.rel, to: dest.rel, tree: listTree(root) };
}

export function trashEntry(root: string, rel: string) {
  const src = resolveSafe(root, rel);
  requireValid(fs.existsSync(src.full), "來源不存在");
  const id = Date.now() + "-" + randomUUID();
  const dest = join(folioDir(root), "trash", id);
  fs.mkdirSync(folioDir(root) + "/trash", { recursive: true });
  fs.renameSync(src.full, dest);
  writeAtomic(dest + ".json", JSON.stringify({ id, path: src.rel, at: new Date().toISOString() }));
  return { id, tree: listTree(root) };
}

export function listTrash(root: string) {
  const dir = join(folioDir(root), "trash");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((n) => n.endsWith(".json"))
    .map((n) => JSON.parse(read(join(dir, n), 65536).toString()));
}

export function restoreTrash(root: string, id: string) {
  requireValid(/^[0-9]+-[0-9a-f-]{36}$/.test(id), "回收站項目無效");
  const meta = JSON.parse(read(join(folioDir(root), "trash", id + ".json"), 65536).toString());
  const dest = resolveSafe(root, meta.path);
  requireValid(!fs.existsSync(dest.full), "原位置已有同名項目");
  ensureParent(dest.full);
  fs.renameSync(join(folioDir(root), "trash", id), dest.full);
  fs.unlinkSync(join(folioDir(root), "trash", id + ".json"));
  return listTree(root);
}

export function uniqueMarkdown(root: string, dir: string, stem: string) {
  const folderRel = dir ? cleanRel(dir) : "";
  const parent = folderRel ? join(root, folderRel) : root;
  const name = uniqueName(parent, assertName(stem).replace(/\.md$/i, "") + ".md");
  return (folderRel ? folderRel + "/" : "") + name;
}
