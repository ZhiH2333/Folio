import { pathToFileURL } from "node:url";
import { inspect, migrate } from "./migrate";
import { settings, importImage } from "./store";
import { build, serve } from "./preview";
import { shell } from "electron";
import { save } from "./posts";
import type { Post } from "./api";
import { list } from "./posts";
import { app, BrowserWindow } from "electron";
import path from "node:path";
import {
  adoptFolder,
  createFolder,
  createMarkdown,
  createVault,
  listTrash,
  listTree,
  loadNote,
  moveEntry,
  openVault,
  renameEntry,
  restoreTrash,
  saveNote,
  trashEntry,
  uniqueMarkdown,
} from "./vault";
import { buildIndex, rewriteLinks, searchIndex } from "./knowledge";
import { lastRoot, readRecent, remember } from "./recent";
import { buildSite, readSiteConfig, writeSiteConfig } from "./sitebuild";
import { siteManifest } from "./sitemanifest";
import { renderMarkdown } from "./markdown";
import { listMarkdown, loadNote as load } from "./vault";
import { deleteMedia, listMedia } from "./media";
import { watch } from "node:fs";

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 540,
    minHeight: 480,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (e) => e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  win.webContents.on("will-prevent-unload", (e) => {
    if (
      dialog.showMessageBoxSync(win, {
        type: "warning",
        buttons: ["返回編輯", "放棄並關閉"],
        defaultId: 0,
        cancelId: 0,
        message: "尚有未保存內容或操作進行中。返回編輯可先保存。",
      }) === 1
    )
      e.preventDefault();
  });
  register(win);
  win.loadFile(path.join(__dirname, "index.html"));
});
app.on("window-all-closed", () => app.quit());
import { dialog, ipcMain } from "electron";
import { workspace, Problem, requireValid } from "./store";
import { realpathSync } from "node:fs";
import type { Result, Action } from "./api";

function register(win: BrowserWindow) {
  let plan: ReturnType<typeof inspect> | undefined;
  let current: ReturnType<typeof workspace> | undefined;
  let vault: ReturnType<typeof openVault> | undefined;
  let preview: Awaited<ReturnType<typeof serve>> | undefined;
  function stop() {
    watcher?.close();
    watcher = undefined;
    preview?.stop();
    preview = undefined;
  }
  win.on("closed", stop);
  let busy = false;
  let watcher: ReturnType<typeof watch> | undefined;
  const userData = () => realpathSync(app.getPath("userData"));
  function watchRoot(root: string) {
    watcher?.close();
    try {
      watcher = watch(root, { recursive: true }, () => {
        if (!win.isDestroyed()) win.webContents.send("folio-changed");
      });
    } catch {
      watcher = undefined;
    }
  }
  function rememberCurrent() {
    if (vault) remember(userData(), { root: vault.root, id: vault.id, title: vault.title, kind: vault.kind });
    else if (current) remember(userData(), { root: current.root, id: current.id, title: current.title, kind: "v1" });
  }
  function openRoot(root: string) {
    const opened = openVault(root);
    vault = opened;
    current = opened.kind === "v1" ? workspace(root) : undefined;
    rememberCurrent();
    watchRoot(root);
    if (opened.kind === "v1")
      return {
        site: {
          id: opened.id,
          title: opened.title,
          posts: list(root),
          theme: current!.theme,
          kind: "v1" as const,
        },
      };
    return {
      vault: { id: opened.id, title: opened.title, kind: "v2" as const },
      tree: listTree(root),
      index: buildIndex(root),
      config: readSiteConfig(root),
      recent: readRecent(userData()),
    };
  }
  ipcMain.handle(
    "folio",
    async (
      e,
      action: Action,
      data: {
        title: string;
        theme: string;
        siteId: string;
        post: Post;
        path: string;
        raw: string;
        revision: string;
        name: string;
        to: string;
        query: string;
        id: string;
        description: string;
        author: string;
        url: string;
      },
    ): Promise<Result> => {
      if (
        busy ||
        e.sender !== win.webContents ||
        e.senderFrame !== win.webContents.mainFrame ||
        e.senderFrame.url !== pathToFileURL(path.join(__dirname, "index.html")).href
      )
        return { error: "操作中" };
      busy = true;
      try {
        if (action === "recent") return { recent: readRecent(userData()) };
        if (action === "restore") {
          const root = lastRoot(userData());
          if (!root) return {};
          return openRoot(realpathSync(root));
        }
        if (action === "close") {
          stop();
          current = undefined;
          vault = undefined;
          return { recent: readRecent(userData()) };
        }
        if (action === "render") return { html: renderMarkdown(String(data.raw || "")) };
        if (vault?.kind === "v2") {
          requireValid(data.siteId === vault.id && openVault(vault.root).id === vault.id, "請重新開啟工作空間");
          if (action === "tree") return { tree: listTree(vault.root) };
          if (action === "load") return { note: loadNote(vault.root, data.path) };
          if (action === "saveNote") {
            const note = saveNote(vault.root, data.path, data.raw, data.revision);
            return { note, tree: listTree(vault.root), index: buildIndex(vault.root) };
          }
          if (action === "createNote") {
            const rel = data.path || uniqueMarkdown(vault.root, "", data.name || "未命名");
            const note = createMarkdown(vault.root, rel);
            return { note, tree: listTree(vault.root), index: buildIndex(vault.root) };
          }
          if (action === "createFolder") return { tree: createFolder(vault.root, data.path) };
          if (action === "rename") {
            const before = loadNote(vault.root, data.path);
            const moved = renameEntry(vault.root, data.path, data.name);
            if (/\.md$/i.test(moved.to)) {
              for (const file of listMarkdown(vault.root)) {
                const note = load(vault.root, file);
                const next = rewriteLinks(note.raw, before.title, data.name.replace(/\.md$/i, ""), moved.from, moved.to);
                if (next !== note.raw) saveNote(vault.root, file, next, note.revision);
              }
            }
            return { tree: listTree(vault.root), index: buildIndex(vault.root) };
          }
          if (action === "move") return { tree: moveEntry(vault.root, data.path, data.to).tree };
          if (action === "trash") return { tree: trashEntry(vault.root, data.path).tree, trash: listTrash(vault.root) };
          if (action === "listTrash") return { trash: listTrash(vault.root) };
          if (action === "restoreTrash") return { tree: restoreTrash(vault.root, data.id) };
          if (action === "index" || action === "refresh")
            return { tree: listTree(vault.root), index: buildIndex(vault.root), media: listMedia(vault.root) };
          if (action === "media") return { media: listMedia(vault.root) };
          if (action === "mediaDelete") return { media: deleteMedia(vault.root, data.path, data.query === "force") };
          if (action === "search") return { hits: searchIndex(buildIndex(vault.root), data.query || "") };
          if (action === "siteGet") return { config: readSiteConfig(vault.root) };
          if (action === "siteSet")
            return {
              config: writeSiteConfig(vault.root, {
                title: data.title,
                description: data.description,
                author: data.author,
                url: data.url,
                theme: data.theme,
              }),
            };
          if (action === "daily") {
            const day = new Date().toISOString().slice(0, 10);
            const rel = "日記/" + day + ".md";
            try {
              return { note: loadNote(vault.root, rel), tree: listTree(vault.root) };
            } catch {
              try {
                createFolder(vault.root, "日記");
              } catch {
                /* folder may already exist */
              }
              return {
                note: createMarkdown(vault.root, rel, "---\ntitle: " + day + "\npublish: false\n---\n"),
                tree: listTree(vault.root),
              };
            }
          }
          if (action === "image") {
            const pick = await dialog.showOpenDialog(win, {
              properties: ["openFile"],
              filters: [{ name: "圖片", extensions: ["png", "jpg", "jpeg", "webp", "gif"] }],
            });
            return pick.canceled ? {} : { image: importImage(vault.root, pick.filePaths[0]) };
          }
          if (action === "reveal") {
            requireValid(preview, "請先生成");
            shell.showItemInFolder(path.join(preview.verify(), "index.html"));
            return {};
          }
          if (action === "preview") {
            requireValid(preview, "請先生成");
            preview.verify();
            await shell.openExternal(preview.url);
            return {};
          }
          if (action === "build") {
            stop();
            const out = buildSite(vault.root, userData());
            const manifest = siteManifest(out.dir, out.files);
            preview = await serve({ dir: out.dir, files: out.files, manifest });
            return { url: preview.url };
          }
        }
        if (
          action === "settings" ||
          action === "image" ||
          action === "build" ||
          action === "preview" ||
          action === "reveal" ||
          action === "save"
        ) {
          requireValid(
            current && current.id === data.siteId && workspace(current.root).id === current.id,
            "請重新開啟站點",
          );
          if (action === "reveal") {
            requireValid(preview, "請先生成");
            shell.showItemInFolder(path.join(preview.verify(), "index.html"));
            return {};
          }
          if (action === "preview") {
            requireValid(preview, "請先生成");
            preview.verify();
            await shell.openExternal(preview.url);
            return {};
          }
          stop();
          if (action === "image") {
            const pick = await dialog.showOpenDialog(win, {
              properties: ["openFile"],
              filters: [{ name: "圖片", extensions: ["png", "jpg", "jpeg", "webp", "gif"] }],
            });
            return pick.canceled ? {} : { image: importImage(current.root, pick.filePaths[0]) };
          }
          if (action === "settings") {
            current = settings(current, data.title, data.theme);
            return {
              site: {
                title: current.title,
                theme: current.theme,
                id: current.id,
                posts: list(current.root),
                kind: "v1",
              },
            };
          }
          if (action === "build") {
            const out = await build(current.root, userData());
            preview = await serve(out);
            return { url: preview.url };
          }
          return { saved: save(current.root, data.post) };
        }
        requireValid(
          action === "inspect" ||
            action === "migrate" ||
            action === "open" ||
            action === "create" ||
            action === "createVault" ||
            action === "openVault" ||
            action === "adopt",
          "未知操作",
        );
        const pick = await dialog.showOpenDialog(win, {
          properties: ["openDirectory", "createDirectory"],
        });
        if (pick.canceled) return {};
        const dir = realpathSync(pick.filePaths[0]);
        if (action === "inspect") {
          plan = inspect(dir);
          return {
            report:
              plan.posts.length +
              " 篇，含 " +
              plan.posts.filter((p) => p.draft).length +
              " 篇草稿，" +
              plan.images.size +
              " 張圖片。舊連結、日期、封面、主題、設定與其他欄位不轉換。請在新站逐篇核對。",
          };
        }
        if (action === "migrate") requireValid(plan, "請先檢查來源");
        if (action === "createVault") {
          createVault(dir);
          return openRoot(dir);
        }
        if (action === "adopt") {
          adoptFolder(dir);
          return openRoot(dir);
        }
        if (action === "openVault") return openRoot(dir);
        const { id, title, root } = workspace(action === "migrate" && plan ? migrate(plan, dir) : dir, action === "create");
        const posts = list(root);
        current = workspace(root);
        vault = { kind: "v1", id, title, root };
        plan = undefined;
        rememberCurrent();
        return { site: { id, title, posts, theme: current.theme, kind: "v1" } };
      } catch (err) {
        return {
          error: err instanceof Problem ? err.message : "無法讀寫，請檢查站點格式、權限與磁碟空間",
        };
      } finally {
        busy = false;
      }
    },
  );
}
