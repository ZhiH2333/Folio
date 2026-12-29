import { contextBridge, ipcRenderer } from "electron";
import type { Action } from "./api";
contextBridge.exposeInMainWorld("folio", {
  platform: process.platform,
  run: (action: Action, data: unknown) => ipcRenderer.invoke("folio", action, data),
  onChanged: (cb: () => void) => {
    const listener = () => cb();
    ipcRenderer.on("folio-changed", listener);
    return () => ipcRenderer.removeListener("folio-changed", listener);
  },
});
