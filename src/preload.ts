import { contextBridge } from "electron";
contextBridge.exposeInMainWorld("folio", { platform: process.platform });
