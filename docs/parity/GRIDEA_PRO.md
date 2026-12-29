# Gridea Pro 官方功能研究

- 研究日期：2026-12-29（Asia/Shanghai）
- 對標版本：Gridea Pro **v1.4.0**（changelog 日期 2026-12-12）
- 方法：官方文件、更新日誌、GitHub 公開 README。未安裝應用，未複製 GPL 原始碼或主題。
- 授權：GPL-3.0。Folio 只做獨立實作與格式研究。

## 已讀來源

| 來源 | 結果 |
|---|---|
| https://github.com/Gridea-Pro/gridea-pro | 倉庫可讀。README-en.md 由 GitHub API 取得全文 |
| https://are.ink | 已讀。作者示例站，可見置頂、熱門、閃念入口 |
| https://gridea.pro/docs/ | 已讀目錄 |
| https://gridea.pro/docs/features/ | 已讀功能概覽 |
| https://gridea.pro/docs/getting-started/configuration/ | 已讀。站點資訊、多平台發布、選單、主題、資料位置 |
| https://gridea.pro/docs/getting-started/first-post/ | 已讀。TipTap + CodeMirror、封面、置頂、隱藏、草稿 |
| https://gridea.pro/docs/features/memos/ | 搜尋摘要已讀要點 |
| https://gridea.pro/docs/features/tags-categories/ | 搜尋摘要 |
| https://gridea.pro/docs/features/comments/ | 搜尋摘要。七種評論 |
| https://gridea.pro/docs/features/seo/ | 搜尋摘要 |
| https://gridea.pro/docs/features/pwa/ | 搜尋摘要 |
| https://gridea.pro/docs/features/links/ | 搜尋摘要 |
| https://gridea.pro/docs/features/cdn-media/ | 已讀。v1.4.0 CDN 為 jsDelivr／自訂基礎 URL；圖床為 S.EE |
| https://gridea.pro/docs/themes/ | 已讀。Jinja2／Go／EJS |
| https://gridea.pro/docs/themes/variables/ | 已讀 |
| https://gridea.pro/docs/themes/config-schema/ | 已讀 |
| https://gridea.pro/docs/getting-started/deployment/ | 搜尋摘要。八個內建發布入口 |
| https://gridea.pro/docs/deployment/github-pages/ | 搜尋摘要 |
| https://gridea.pro/changelog/ | 已讀 v1.4.0、v1.3.2、v1.3.1、v1.3.0 要點 |
| https://gridea.pro/docs/features/ai/ | **404** |
| https://gridea.pro/docs/features/cdn/ | **404**，改讀 `cdn-media` |
| WebFetch GitHub HTML README | 首次抓取正文為空，改以 API 讀取 |

未安裝桌面應用，介面細節以文件為準。文件與 README 若不一致，以標明版本的文件為準，並記錄差異。

## 文件差異（必須保留）

- 入門頁舊文仍寫「即時預覽分屏」；v1.4.0 第一篇文章頁寫明 TipTap 富文本與 CodeMirror 原始碼切換，文章預覽用 `Ctrl+P`，整站預覽走本機服務。
- 功能概覽搜尋摘要曾列又拍雲、Cloudinary；v1.4.0 CDN 文件寫明沒有又拍雲、Cloudinary 或 S3 的獨立上傳接口。對標以 v1.4.0 CDN 文件為準。
- README 發布列表未寫 Cloudflare／ESA／EdgeOne，但 v1.4.0 changelog 已加入。對標納入這三個平台。

## 功能清單（官方）

### 寫作

TipTap 所見即所得、斜線命令、氣泡選單、CodeMirror 原始碼、KaTeX、Mermaid、註腳、摺疊區塊、表格、任務列表、圖片拖放與貼上、程式碼高亮、中日韓字數與閱讀時間、AI 續寫與摘要。

### 內容

文章、草稿、置頂、列表隱藏、自訂 URL、封面、標籤（含顏色與 slug）、分類（含層級描述與封面）、分類頁與總覽、閃念（`#標籤`、圖片、熱力圖）、友鏈、導覽選單、應用內全文搜尋、評論管理。

獨立頁面：官方 issue #172 說明客戶端不提供建立／編輯獨立頁面，由主題 `templates/pages/` 產生。Folio 仍應提供作者可寫的獨立頁面，因為這是發布工作空間的必要能力；對標時記為「參考產品由主題承擔，Folio 以內容檔獨立實作」。

### 主題與生成

內建與社群主題、三引擎、`config.json` 自訂表單、首頁／文章／歸檔／標籤／分類／閃念／友鏈／404、分頁、`/api/search.json`、`static/` 原樣輸出、相關文章。

### SEO 與站點能力

Sitemap、RSS／Atom、robots.txt、Open Graph、Twitter Card、JSON-LD、統計與站長驗證、`llms.txt`、PWA、自訂 head。

### 媒體

本地媒體目錄、CDN 改寫、S.EE 圖床、可選 WebP。憑據在 v1.4.0 文件中寫為本地 JSON，不是鑰匙圈；Folio 不得把密鑰寫進倉庫或日誌。

### 發布

GitHub Pages、Netlify、Vercel、Cloudflare、EdgeOne Pages、ESA Pages、Coding Pages、SFTP／FTP。可多目標。Git 發布文件描述對產物分支強制推送；Folio 預設不得未經確認覆蓋遠端，也不得對正式站點自動發布。

### 其他

從 Gridea 遷移、多站點目錄、11 種介面語言、自動更新、系統匣、MCP 42 項工具與 5 個工作流。MCP 與內建 AI 屬第三方／可選整合，需獨立安全決策。

## 資料格式（只研究，不搬程式）

v1.4.0 站點源含 `posts/`、主題、圖片與 `config/`。文章為 Markdown + YAML。閃念在 `config/memos.json`，友鏈在 `config/links.json`。Folio 既有遷移只承諾更早的子集，見 `docs/MIGRATION.md`。擴大遷移範圍前必須另做只讀掃描與隔離匯入。
