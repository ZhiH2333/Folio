# Folio 功能對標最終報告

**狀態：Partially Completed**

人工驗收與 PR 合併權由產品負責人保留。本報告不把部分完成寫成全面完成。

## 1. Obsidian 對標

研究版本 1.16.2（2026-12-22）。已建立 Vault、開啟資料夾、巢狀 Markdown、CodeMirror 原始碼、分屏／閱讀、Wiki 連結索引、搜尋、命令面板雛形、每日筆記、圖譜節點、回收站。Live Preview、Canvas、Bases、完整搜尋運算子、Sync／Publish、行動版、社群外掛仍未完成或 Not Applicable。詳見 FEATURE_MATRIX 與 OBSIDIAN.md。

## 2. Gridea Pro 對標

研究版本 1.4.0（2026-12-12）。v1 站點閉環仍在。v2 可標記發布並生成首頁、文章、歸檔、標籤、RSS、sitemap、robots、404、search.json。主題引擎、閃念、友鏈、評論、多平台部署、AI／MCP 仍 Missing 或 Blocked。

## 3. Folio 原有功能

v1 建立／開啟站點、保存、生成、本機預覽、Gridea 子集匯入仍保留。本輪 macOS 桌面回歸通過。

## 4. 本輪新增

- `docs/parity/*` 對標與執行狀態
- v2 工作空間格式與路徑安全
- 檔案樹、重新命名、回收站
- CodeMirror 6 編輯器
- 可重建知識索引與搜尋
- 發布邊界
- 擴充靜態輸出
- 媒體引用檢查
- 最近工作區

## 5. 完成度

以 FEATURE_MATRIX 為準。Verified 僅限該檔列出的項目。

## 6. 架構

見 docs/parity/ARCHITECTURE.md。Markdown 仍是事實來源。v1 與 v2 並存。

## 7. 核心工作流

已驗證：建立 v2 → 編輯歡迎筆記 → 保存到磁碟 → 標記發布 → 生成 → 本機預覽 RSS → 搜尋。  
已驗證：v1 建立站點 → 保存 → 重啟讀回 → 生成預覽。  
未驗證：媒體插入後生成、遠端發布、重啟後還原 v2 編輯狀態的完整人工清單。

## 8. 測試與效能

23 項 Vitest 通過。100／1000／10000 檔索引數據見 VERIFICATION.md。未捏造。

## 9. 資料安全

路徑越界拒絕、保存 revision 衝突、回收站、發布預設關閉、媒體被引用時預設拒刪。v1 原子寫入仍在。未做斷電測試。

## 10. 平台

本輪在 macOS arm64 執行桌面測試。Windows／Linux 本輪未重跑。

## 11. 已知問題

見 KNOWN_ISSUES.md。圖譜不是力導向。重新命名連結更新未做獨立桌面驗證。watch 在部分系統可能失敗並被吞掉。

## 12. 無法實現或無法驗證

Obsidian Sync／Publish、行動版、真實遠端發布、Gridea 三引擎主題相容。

## 13. 阻塞

見 BLOCKERS.md。

## 14. 下一階段 UI

功能殼已能承載檔案樹與編輯器。全域視覺重構仍凍結，待功能體系更完整後再做。
