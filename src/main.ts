import { pathToFileURL } from "node:url";
import { inspect, migrate } from "./migrate";
import { settings, importImage, deleteMedia } from "./store";
import {
  rememberPostTerms,
  saveCategory,
  deleteCategory,
  sortCategories,
  saveTag,
  deleteTag,
  sortTags,
  saveMenu,
  deleteMenu,
  sortMenus,
} from "./catalog";
import { loadSite } from "./site";
import { build, serve } from "./preview";
import { shell } from "electron";
import { save } from "./posts";
import type { Post } from "./api";
import { list } from "./posts";
import { app, BrowserWindow } from "electron";
import path from "node:path";
app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1100,
    height: 740,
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
  win.webContents.session.setPermissionRequestHandler((_w, _p, cb) =>
    cb(false),
  );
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
import { readRecent, writeRecent } from "./prefs";
import { realpathSync } from "node:fs";
import type { Result, Action, Site, Term, MenuItem } from "./api";
function payload(site: ReturnType<typeof workspace>): Site {
  return loadSite(site.root);
}
function remember(site: ReturnType<typeof workspace>) {
  writeRecent(realpathSync(app.getPath("userData")), {
    path: site.root,
    siteId: site.id,
  });
}
function register(win: BrowserWindow) {
  let plan: ReturnType<typeof inspect> | undefined;
  let current: ReturnType<typeof workspace> | undefined;
  let preview: Awaited<ReturnType<typeof serve>> | undefined;
  function stop() {
    preview?.stop();
    preview = undefined;
  }
  win.on("closed", stop);
  let busy = false;
  ipcMain.handle(
    "folio",
    async (
      e,
      action: Action,
      data: {
        title: string;
        theme: string;
        description: string;
        siteId: string;
        post: Post;
        term: Term;
        menu: MenuItem;
        ids: string[];
        id: string;
        file: string;
      },
    ): Promise<Result> => {
      if (
        busy ||
        e.sender !== win.webContents ||
        e.senderFrame !== win.webContents.mainFrame ||
        e.senderFrame.url !==
          pathToFileURL(path.join(__dirname, "index.html")).href
      )
        return { error: "操作中" };
      busy = true;
      try {
        if (action === "close") {
          stop();
          current = undefined;
          return {};
        }
        if (action === "restore") {
          const recent = readRecent(realpathSync(app.getPath("userData")));
          if (!recent) return {};
          let root = "";
          try {
            root = realpathSync(recent.path);
          } catch {
            throw new Problem("上次工作區已不存在，請重新開啟");
          }
          const site = workspace(root);
          requireValid(
            site.id === recent.siteId,
            "站點 ID 與上次紀錄不符，請重新開啟",
          );
          current = site;
          return { site: payload(site) };
        }
        if (
          action === "settings" ||
          action === "image" ||
          action === "build" ||
          action === "preview" ||
          action === "reveal" ||
          action === "save" ||
          action === "categorySave" ||
          action === "categoryDelete" ||
          action === "categorySort" ||
          action === "tagSave" ||
          action === "tagDelete" ||
          action === "tagSort" ||
          action === "menuSave" ||
          action === "menuDelete" ||
          action === "menuSort" ||
          action === "mediaDelete"
        ) {
          requireValid(
            current &&
              current.id === data.siteId &&
              workspace(current.root).id === current.id,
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
              filters: [
                {
                  name: "圖片",
                  extensions: ["png", "jpg", "jpeg", "webp", "gif"],
                },
              ],
            });
            if (pick.canceled) return {};
            const image = importImage(current.root, pick.filePaths[0]);
            return { image, site: payload(current) };
          }
          if (action === "settings") {
            current = settings(
              current,
              data.title,
              data.theme,
              data.description ?? current.description,
            );
            return { site: payload(current) };
          }
          if (action === "build") {
            const out = await build(
              current.root,
              realpathSync(app.getPath("userData")),
            );
            preview = await serve(out);
            return { url: preview.url };
          }
          if (action === "save") {
            const saved = save(current.root, data.post);
            rememberPostTerms(current.root, saved.category, saved.tags);
            return { saved, site: payload(current) };
          }
          if (action === "categorySave") saveCategory(current.root, data.term);
          else if (action === "categoryDelete")
            deleteCategory(current.root, data.id);
          else if (action === "categorySort")
            sortCategories(current.root, data.ids);
          else if (action === "tagSave") saveTag(current.root, data.term);
          else if (action === "tagDelete") deleteTag(current.root, data.id);
          else if (action === "tagSort") sortTags(current.root, data.ids);
          else if (action === "menuSave") saveMenu(current.root, data.menu);
          else if (action === "menuDelete") deleteMenu(current.root, data.id);
          else if (action === "menuSort") sortMenus(current.root, data.ids);
          else if (action === "mediaDelete")
            deleteMedia(current.root, data.file, list(current.root));
          return { site: payload(current) };
        }
        requireValid(
          action === "inspect" ||
            action === "migrate" ||
            action === "open" ||
            action === "create",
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
        const { root } = workspace(
          action === "migrate" && plan ? migrate(plan, dir) : dir,
          action === "create",
        );
        current = workspace(root);
        remember(current);
        plan = undefined;
        return { site: payload(current) };
      } catch (err) {
        return {
          error:
            err instanceof Problem
              ? err.message
              : "無法讀寫，請檢查站點格式、權限與磁碟空間",
        };
      } finally {
        busy = false;
      }
    },
  );
}
