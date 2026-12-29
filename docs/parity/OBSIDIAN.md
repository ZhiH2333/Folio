# Obsidian 官方功能研究

- 研究日期：2026-12-29（Asia/Shanghai）
- 對標版本：Obsidian Desktop **1.16.2** 公開版（changelog 日期 2026-12-22）
- 方法：官方網站、官方說明、官方更新日誌。未安裝 Obsidian 桌面應用，未做實機操作。
- 授權：專有軟體。只記錄公開功能描述，不複製程式、圖示或主題。

## 已讀來源

| 來源 | 結果 |
|---|---|
| https://obsidian.md | 已讀。本地 Markdown、連結、圖譜、Canvas、外掛、Sync、Publish |
| https://obsidian.md/help 與 https://help.obsidian.md | 已讀首頁 |
| https://obsidian.md/help/plugins | 已讀。核心外掛清單 |
| https://obsidian.md/help/vault | 已讀。Vault 為本機資料夾 |
| https://obsidian.md/help/syntax | 已讀。基本 Markdown、標籤外的內部連結、註解 `%%` |
| https://obsidian.md/help/advanced-syntax | 已讀。表格、Mermaid、數學 |
| https://obsidian.md/help/links | 已讀。Wiki 連結、標題與區塊引用、重新命名時更新連結 |
| https://obsidian.md/help/embeds | 已讀。`![[...]]` 嵌入筆記、圖片、音訊、PDF、Canvas |
| https://obsidian.md/help/callouts | 已讀 |
| https://obsidian.md/help/properties | 已讀。YAML 屬性型別 |
| https://obsidian.md/help/tags | 已讀。巢狀標籤 |
| https://obsidian.md/help/edit-and-read | 已讀。閱讀、即時預覽、原始碼 |
| https://obsidian.md/help/plugins/file-explorer | 已讀 |
| https://obsidian.md/help/plugins/search | 已讀。運算子、正規式、屬性搜尋 |
| https://obsidian.md/help/plugins/graph | 已讀。全域與局部圖譜 |
| https://obsidian.md/help/plugins/canvas | 已讀。`.canvas` / JSON Canvas |
| https://obsidian.md/help/bases | 已讀。表格、列表、卡片、看板、地圖 |
| https://obsidian.md/help/plugins/daily-notes | 已讀 |
| https://obsidian.md/help/plugins/file-recovery | 已讀。快照預設約 5 分鐘、保留 7 天 |
| https://obsidian.md/changelog/2026-12-22-desktop-v1.16.2/ | 已讀。1.16.2 新增日期選擇、預設範本、標籤重新命名與巢狀、命令釘選等 |
| https://obsidian.md/help/sync/security | 搜尋摘要。端對端加密為預設 |
| https://obsidian.md/help/publish/limitations | 搜尋摘要。Publish 限制 |
| https://obsidian.md/help/search | **404**。改用 `/help/plugins/search` |

未逐頁讀完的官方說明（例如各核心外掛細節、行動版、Web Clipper、CLI、Importer、Maps）列為後續補研，不假裝已完成全文研究。

## 核心原生與官方可選功能

官方核心外掛（2026-12-29 讀取 https://obsidian.md/help/plugins）：

Audio recorder、Backlinks、Bases、Bookmarks、Canvas、Command palette、Daily notes、File explorer、File recovery、Footnotes view、Graph view、Note composer、Outgoing links、Outline、Page preview、Properties view、Publish、Quick switcher、Random note、Search、Slash commands、Slides、Sync、Tags view、Templates、Unique note creator、Web viewer、Word count、Workspaces。

官方另維護社群庫外掛：Importer、Maps。Format converter 出現在部分第三方整理，官方當日清單未列，不納入已核實核心清單。

## 編輯與 Markdown

- 檢視：Reading、Live Preview、Source。1.16 選單名稱為 Read / Edit / Source。
- CommonMark 風格基本語法，另有刪除線、高亮 `==`、任務列表、註腳、表格、Mermaid、數學、Callout、註解 `%%`。
- 內部連結：`[[Note]]`、`[[Note#Heading]]`、`[[Note#^block]]`、別名 `|`。
- 嵌入：`![[Note]]`、圖片尺寸、`#invert`。
- 屬性：文字、列表、數字、核取、日期、日期時間、標籤。
- 重新命名檔案時可自動更新內部連結。

## 工作空間與資料

- Vault 是本機資料夾，可新建或把既有資料夾當 Vault。
- 檔案總管：建立、刪除、重新命名、拖放移動、內容選單、自動顯示目前檔案。
- 開放格式：Markdown、附件、`.canvas`、`.base`。
- File recovery 快照存在全域設定區，不是完整備份。

## 知識、搜尋、導航

- 反向連結與未連結提及、對外連結、大綱、標籤檢視、屬性檢視。
- 全域／局部圖譜，可篩選標籤、附件、孤立節點，可分組上色。
- 搜尋運算子：`file:` `path:` `content:` `tag:` `line:` `block:` `section:` `task:`，屬性 `[key:value]`，正規式。
- Quick switcher、Command palette、書籤、每日筆記、範本、隨機筆記、唯一筆記、筆記合併／拆分。
- 多分頁、分割、工作區版面儲存。

## 平台、雲端與擴充

| 類別 | 項目 | Folio 策略 |
|---|---|---|
| 平台相關 | 行動版、掃描、語音擷取、iPhone Duo | 首發桌面；行動版 Not Applicable，理由是目前產品只交付桌面 |
| 雲端服務 | Obsidian Sync、Obsidian Publish | 不繞過付費或帳號。以本地備份、Git／資料夾同步適配、自有靜態發布替代 |
| 官方可選 | Publish 網站密碼、自訂網域 | 發布邊界與靜態託管適配，不接 Obsidian 託管 |
| 擴充生態 | 社群外掛與主題 API | 建立 Folio 自己的外掛 API，不宣稱能執行 Obsidian 外掛 |
| 第三方 | Web Clipper、URI、CLI | 可做 Folio URI／CLI 的獨立能力，不實作 Obsidian 協定相容，除非另立決策 |

## 1.16.2 需補入對標的近期能力

日期與時間選擇器、新筆記預設範本、標籤重新命名與拖放巢狀、Quick switcher 檔案選單、命令面板釘選、合併多則筆記、大型 Vault 效能。這些已列入矩陣，狀態見 FEATURE_MATRIX。
