# 對標架構

保留已批准的 Electron 安全邊界：sandbox、contextIsolation、preload 白名單、主程序驗證。不更換技術棧。

## 邏輯模組

| 模組 | 職責 | 依賴方向 | 資料所有權 |
|---|---|---|---|
| Application Shell | 視窗、選單、對話框、IPC | 只呼叫應用服務 | 無視窗以外的內容 |
| Workspace | 建立、開啟、最近列表、格式版本 | 檔案系統 | `.folio/workspace.json` 或 v1 `site.json` |
| Content Engine | 路徑安全、讀寫、重新命名、回收站、原子寫入 | 檔案系統 | 使用者 Markdown 與附件 |
| Markdown Engine | 解析與渲染，編輯預覽與網站共用 | 無 UI | 不寫檔 |
| Editor Engine | CodeMirror 緩衝、尋找、命令 | Markdown 原文 | 未保存緩衝屬應用狀態 |
| Knowledge Engine | 連結、標籤、大綱、反向連結 | 索引 | 索引可刪重建 |
| Search Engine | 檔名與全文查詢 | 索引 | 同上 |
| Asset Manager | 匯入、引用、刪除前檢查 | Content | `media/` 或附件路徑 |
| Site Engine | 只讀已保存且允許發布的快照 | Markdown、Asset | 輸出目錄，不回寫原稿 |
| Theme Engine | 原創預設主題與設定 | Site | 主題檔與站點設定 |
| Publishing Engine | 匯出與遠端適配 | Site 產物 | 憑證不進倉庫 |
| Sync Engine | 備份、快照、衝突複本 | Content | 不覆蓋衝突方 |
| Extension Engine | 命令與生命週期 | Shell | 外掛不得任意讀寫 |

依賴只允許由外向內：UI → 應用服務 → 領域 → 檔案。索引不得成為寫入來源。

## 格式

v1：`site.json` version 1、`posts/<uuid>.md`、`media/`。繼續支援。

v2：

```
.folio/workspace.json
.folio/trash/
.folio/history/
*.md 與資料夾
media/
```

`workspace.json` 含 version、id、title。筆記可用任意相對路徑，禁止 `..`、符號連結與保留名。frontmatter 可含 title、tags、publish、draft、slug、date 及未知欄位；寫回時盡量保留未知欄位。

## 單一事實來源

- 正文與屬性：Markdown 檔
- 站點發布設定：v2 為 `.folio/site.json`，v1 為 `site.json`
- 最近工作區：應用 userData，不是內容
- 索引：`.folio/index.json`，可重建
- 網站：獨立輸出目錄

## 安全

路徑必須落在工作區內。刪除進回收站。覆蓋前保留舊版。網站只包含發布邊界內的文件。預覽 CSP 維持。外掛預設無檔案與網路權限。
