import { contextBridge, ipcRenderer } from "electron";
import type { Action } from "./api";
contextBridge.exposeInMainWorld("folio", {
  platform: process.platform,
  run: (action: Action, data: unknown) =>
    ipcRenderer.invoke("folio", action, data),
});
