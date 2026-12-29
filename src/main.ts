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
  register(win);
  win.loadFile(path.join(__dirname, "index.html"));
});
app.on("window-all-closed", () => app.quit());
import { dialog, ipcMain } from "electron";
import { workspace, Problem, requireValid } from "./store";
import { realpathSync } from "node:fs";
import type { Result, Action } from "./api";
function register(win: BrowserWindow) {
  let busy = false;
  ipcMain.handle("folio", async (e, action: Action): Promise<Result> => {
    if (busy || e.senderFrame !== win.webContents.mainFrame)
      return { error: "操作中" };
    busy = true;
    try {
      requireValid(action === "open" || action === "create", "未知操作");
      const pick = await dialog.showOpenDialog(win, {
        properties: ["openDirectory", "createDirectory"],
      });
      if (pick.canceled) return {};
      const { id, title, root } = workspace(
        realpathSync(pick.filePaths[0]),
        action === "create",
      );
      return { site: { id, title, posts: list(root) } };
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
  });
}
