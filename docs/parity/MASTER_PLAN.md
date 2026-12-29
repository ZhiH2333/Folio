# Folio 功能對標總計劃

確認人：產品負責人（本輪任務提示）。日期：2026-12-29。範圍：將 Folio 定位調整為本地優先的知識管理、內容創作與發布工作空間；功能對標 Obsidian 與 Gridea Pro，不複製介面或專有資產。本決定取代先前「以少量基礎 CRUD 作為最終交付」的範圍，不取代既有資料安全、IPC 與預覽隔離約束。

## 研究快照

| 產品 | 版本／日期 | 主要來源 | 無法取得 |
|---|---|---|---|
| Obsidian | Desktop 1.16.2，2026-12-22 公開版 | https://obsidian.md 、https://obsidian.md/help/plugins 、語法／連結／Bases／Canvas／搜尋／檔案還原等官方說明、https://obsidian.md/changelog/ | 未安裝桌面應用，未逐項實機操作；`https://obsidian.md/help/search` 回 404，改讀 `/help/plugins/search` |
| Gridea Pro | v1.4.0，2026-12-12 | https://gridea.pro/docs/ 、功能與部署文件、https://gridea.pro/changelog/ 、GitHub README-en.md（GPL-3.0） | 未安裝應用；`/docs/features/ai/` 與 `/docs/features/cdn/` 回 404，CDN 改讀 `/docs/features/cdn-media/`；未複製原始碼 |
| Folio | `main` @ `f26c0f7` | 本倉庫源碼與 docs | 未合併分支 `origin/develop/workspace-sidebar-3d2b` 含側欄、清單與媒體刪除，本輪以 main 為基線，不自動合併該分支的視覺重做 |

授權：Gridea Pro 為 GPL-3.0，只研究公開行為、資料格式與文件，不引入其程式或主題資產。Obsidian 為專有軟體，只研究官方文件描述的功能。JSON Canvas 為開放格式，可獨立實作相容讀寫。

## 產品統一模型

Folio 工作空間是使用者可直接讀取的資料夾。Markdown 與附件是唯一事實來源。索引、圖譜、搜尋與網站輸出都可重建。預設整個工作空間保持本地私有；只有明確標記可發布的內容進入網站。

既有 Folio v1 站點（`site.json` + `posts/<uuid>.md` + `media/`）必須能繼續開啟。新工作空間使用 v2：`.folio/workspace.json`、可巢狀的 Markdown、附件目錄、可重建索引。

## 階段與依賴

1. 對標矩陣與架構約束（本文件組）
2. Phase A 工作空間與檔案系統
3. Phase B 專業 Markdown 編輯器
4. Phase C 知識管理
5. Phase D 搜尋與導航
6. Phase E 部落格內容管理與發布邊界
7. Phase F 媒體
8. Phase G 靜態網站引擎
9. Phase H 主題
10. Phase I 預覽與發布（真實遠端發布需隔離目標與憑證，無則 Blocked）
11. Phase J 同步、備份與還原
12. Phase K 擴充
13. Phase L 桌面體驗（功能性，不做全域換皮）

後續階段不得把未驗證的前置能力標成完成。視覺重構凍結。

## 本輪執行邊界

完整對標 Obsidian 1.16.2 與 Gridea Pro 1.4.0 的全部官方能力，超出單次代理可完成的範圍。本輪先建立權威矩陣，再依依賴實作可驗證的基礎能力，並把未完成項誠實留在矩陣中。最終狀態不得寫成全面完成。
