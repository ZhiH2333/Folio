# 功能對標矩陣

本檔是功能進度的唯一權威記錄。Implemented 不是 Verified。只有真實流程驗證通過才可標 Verified。Not Applicable 必須寫理由。

研究日期：2026-12-29。Obsidian 1.16.2。Gridea Pro 1.4.0。Folio 基線 `main` @ `f26c0f7`。

狀態：Missing / Partial / Broken / Implemented / Verified / Blocked / Not Applicable

類別：1 核心原生 · 2 官方可選 · 3 平台相關 · 4 第三方整合 · 5 雲端服務 · 6 擴充生態

## 統計（本檔更新時重算）

見文末「目前統計」。初始基線幾乎全部 Missing 或 Partial。

## 矩陣

欄位縮寫：場景、Folio、依賴、方案、驗收、測試、優先、證據。完整敘述以本表為準；未列出的參考功能若後續研究補到，必須追加列，不得因未列而視為不存在。

| ID | 名稱 | 參考 | 來源 | 類 | 描述 | Folio | 優先 |
|---|---|---|---|---|---|---|---|
| OBS-001 | 建立 Vault | Obsidian | help/vault | 1 | 在本機建立空資料夾工作區 | Verified：v2 建立與歡迎筆記，桌面流程通過 | P0 |
| OBS-002 | 開啟既有資料夾 | Obsidian | help/vault | 1 | 把已有資料夾當工作區 | Verified：adopt 不改原文 | P0 |
| OBS-003 | 多工作區與最近列表 | Obsidian | help/vault | 1 | 切換與記住多個 Vault | Implemented：recent.json 與還原上次，未做桌面切換清單 | P0 |
| OBS-004 | 檔案總管與巢狀資料夾 | Obsidian | plugins/file-explorer | 1 | 瀏覽、建立、重新命名、刪除、拖放 | Partial：樹、建立、重新命名、回收站已驗證；拖放未做 | P0 |
| OBS-005 | 原始碼／即時預覽／閱讀 | Obsidian | edit-and-read | 1 | 三種檢視 | Implemented：CodeMirror 原始碼、分屏、閱讀；即時預覽未做 | P0 |
| OBS-006 | 分頁與分割 | Obsidian | changelog 1.16 | 1 | 多分頁、左右／上下分割 | Missing | P1 |
| OBS-007 | 基本 Markdown | Obsidian | help/syntax | 1 | 標題、清單、引用、連結、圖片、程式碼 | Partial：共用 markdown-it 渲染，未逐項語法驗收 | P0 |
| OBS-008 | GFM 表格與刪除線 | Obsidian | advanced-syntax | 1 | 表格、刪除線、任務列表 | Partial：markdown-it 預設能力，未專項驗證 | P0 |
| OBS-009 | Wiki 連結與內部連結 | Obsidian | help/links | 1 | `[[Note]]`、標題、區塊、別名 | Partial：渲染與索引已測；標題／區塊跳轉未完成 | P0 |
| OBS-010 | 嵌入 | Obsidian | help/embeds | 1 | `![[note]]`、圖片、尺寸 | Missing | P1 |
| OBS-011 | Callout | Obsidian | help/callouts | 1 | `> [!info]` | Missing | P1 |
| OBS-012 | 屬性 | Obsidian | help/properties | 1 | YAML 型別與屬性檢視 | Partial：僅固定文章欄位 | P0 |
| OBS-013 | 標籤與巢狀標籤 | Obsidian | help/tags | 1 | `#tag`、`#a/b`、標籤檢視 | Partial：從 frontmatter 與正文抽取，tag: 搜尋已測 | P0 |
| OBS-014 | 反向連結與未連結提及 | Obsidian | plugins | 1 | 反向連結、對外連結、未連結提及 | Partial：反向連結來自真實索引；未連結提及未做 | P0 |
| OBS-015 | 大綱 | Obsidian | plugins | 1 | 目前筆記標題大綱 | Implemented：狀態列顯示標題，未做點擊跳轉 | P1 |
| OBS-016 | 搜尋 | Obsidian | plugins/search | 1 | 全文、運算子、正規式、屬性 | Partial：檔名／全文／tag:／file:／正規式；其餘運算子未做 | P0 |
| OBS-017 | Quick switcher | Obsidian | plugins | 1 | 鍵盤開啟／建立筆記 | Partial：⌘O 開啟命令面板搜尋 | P0 |
| OBS-018 | Command palette | Obsidian | plugins | 1 | 命令搜尋與執行 | Partial：⌘P 含新筆記、日記、生成與搜尋 | P0 |
| OBS-019 | 圖譜 | Obsidian | plugins/graph | 1 | 全域與局部圖譜，真實連結 | Implemented：以索引節點畫圓，未做力導向與篩選 | P1 |
| OBS-020 | Canvas | Obsidian | plugins/canvas | 1 | JSON Canvas 無限畫布 | Missing | P2 |
| OBS-021 | Bases | Obsidian | help/bases | 1 | 依屬性的表格／卡片等檢視 | Missing | P2 |
| OBS-022 | 每日筆記 | Obsidian | daily-notes | 2 | 依日期開啟或建立 | Implemented：日記/YYYY-MM-DD.md，未做範本 | P1 |
| OBS-023 | 範本 | Obsidian | plugins | 2 | 插入範本、新筆記預設範本 | Missing | P1 |
| OBS-024 | 書籤 | Obsidian | plugins | 2 | 筆記、標題、搜尋書籤 | Missing | P1 |
| OBS-025 | 檔案還原快照 | Obsidian | file-recovery | 1 | 定期快照與還原 | Partial：保存寫入 `.folio/history`，無還原介面 | P0 |
| OBS-026 | 字數 | Obsidian | plugins | 1 | 字數與字元 | Implemented：狀態列顯示字數、字元、閱讀時間 | P1 |
| OBS-027 | 斜線命令 | Obsidian | plugins | 2 | 編輯器 `/` 命令 | Missing | P1 |
| OBS-028 | 頁面預覽 | Obsidian | plugins | 2 | 懸停預覽連結 | Missing | P2 |
| OBS-029 | 筆記合併拆分 | Obsidian | plugins | 2 | Note composer | Missing | P2 |
| OBS-030 | 隨機／唯一筆記 | Obsidian | plugins | 2 | 隨機開啟、時間戳筆記 | Missing | P2 |
| OBS-031 | 錄音 | Obsidian | plugins | 2 | 筆記內錄音 | Missing | P3 |
| OBS-032 | 註腳檢視 | Obsidian | plugins | 2 | 列出目前註腳 | Missing | P2 |
| OBS-033 | 投影片 | Obsidian | plugins | 2 | 以筆記做簡報 | Missing | P3 |
| OBS-034 | 內建網頁檢視 | Obsidian | plugins | 2 | 應用內開啟外部連結 | Missing | P3 |
| OBS-035 | 工作區版面 | Obsidian | plugins | 2 | 儲存與切換版面 | Missing | P2 |
| OBS-036 | 屬性／標籤總覽 | Obsidian | plugins | 1 | 全庫屬性與標籤 | Missing | P1 |
| OBS-037 | 重新命名時更新連結 | Obsidian | help/links | 1 | 改名後更新內部連結 | Partial：主程序會改寫連結，單元測試只驗證手動改寫 | P0 |
| OBS-038 | 外部變更偵測 | Obsidian | 產品行為 | 1 | 其他程式改檔後重載或提示衝突 | Implemented：遞迴 watch 後 refresh；衝突仍靠 revision | P0 |
| OBS-039 | 數學與 Mermaid | Obsidian | advanced-syntax | 1 | 公式與圖表 | Missing | P1 |
| OBS-040 | 尋找取代 | Obsidian | changelog | 1 | 筆記內尋找與取代 | Implemented：CodeMirror search keymap，未做桌面驗證 | P0 |
| OBS-041 | 自動儲存與不丟稿 | Obsidian | 產品行為 | 1 | 切換與重啟不丟未寫入內容 | Partial：手動保存、切換確認、revision 衝突 | P0 |
| OBS-042 | 命令與快捷鍵自訂 | Obsidian | changelog | 1 | 自訂快捷鍵 | Partial：僅保存快捷鍵 | P1 |
| OBS-043 | 匯入器 | Obsidian | plugins Importer | 2 | 從其他筆記應用匯入 | Partial：僅 Gridea 子集 | P2 |
| OBS-044 | Sync | Obsidian | Sync 說明 | 5 | 官方雲同步與版本歷史 | Not Applicable：專有付費雲。替代見 FOL-SYNC | — |
| OBS-045 | Publish | Obsidian | Publish 說明 | 5 | 官方託管發布 | Not Applicable：專有託管。替代見網站引擎與發布適配 | — |
| OBS-046 | 社群外掛 API | Obsidian | docs.obsidian.md | 6 | 第三方外掛 | Not Applicable：不執行 Obsidian 外掛。替代見 FOL-PLG | — |
| OBS-047 | 行動版 | Obsidian | 1.16 mobile | 3 | iOS／Android | Not Applicable：目前只交付桌面 | — |
| OBS-048 | Web Clipper／URI／CLI | Obsidian | help 首頁 | 2 | 擷取、URI、命令列 | Missing | P3 |
| OBS-049 | 應用主題與 CSS 片段 | Obsidian | help | 2 | 外觀主題 | Missing：凍結全域換皮，僅保留淺色功能殼 | P3 |
| OBS-050 | 地圖 | Obsidian | Maps | 2 | Bases 地圖 | Missing | P3 |
| GP-001 | 建立／切換站點 | Gridea Pro | configuration | 1 | 多站點目錄 | Partial：單次開啟一個 v1 站 | P0 |
| GP-002 | 文章管理 | Gridea Pro | first-post | 1 | 新建、列表、搜尋、排序、批次 | Partial：新建與列表搜尋 | P0 |
| GP-003 | 草稿 | Gridea Pro | first-post | 1 | 草稿不進入靜態站 | Partial：v1 草稿排除已有測試 | P0 |
| GP-004 | 置頂與列表隱藏 | Gridea Pro | first-post | 1 | isTop、hideInList | Missing | P1 |
| GP-005 | 自訂 slug 與發布日期 | Gridea Pro | first-post | 1 | 可讀網址與日期 | Partial：slug 等於 UUID | P0 |
| GP-006 | 封面圖 | Gridea Pro | first-post | 1 | feature image | Missing | P1 |
| GP-007 | 分類與分類頁 | Gridea Pro | tags-categories | 1 | 多分類、封面、總覽、分頁 | Partial：單一字串分類，無分類頁 | P1 |
| GP-008 | 標籤管理與標籤頁 | Gridea Pro | tags-categories | 1 | 顏色、slug、標籤頁 | Partial：字串標籤，無標籤頁 | P1 |
| GP-009 | 導覽選單 | Gridea Pro | configuration | 1 | 名稱與連結、排序 | Partial：以 page 文章充當導覽 | P1 |
| GP-010 | 獨立頁面 | Gridea Pro | issue 172 | 1 | 關於等頁。參考產品由主題模板產生 | Partial：page 旗標 | P1 |
| GP-011 | 閃念 | Gridea Pro | memos | 1 | 短筆記、標籤、熱力圖 | Missing | P2 |
| GP-012 | 友鏈 | Gridea Pro | links | 1 | 名稱、URL、頭像、描述 | Missing | P2 |
| GP-013 | Markdown 編輯器 | Gridea Pro | first-post | 1 | 富文本或原始碼、貼圖、高亮 | Partial：textarea | P0 |
| GP-014 | 本機整站預覽 | Gridea Pro | first-post | 1 | 渲染後本機服務 | Verified：v1 與 v2 桌面預覽 | P0 |
| GP-015 | 主題切換與設定表單 | Gridea Pro | themes | 1 | 多主題、customConfig | Partial：blue／forest 兩色 | P1 |
| GP-016 | 主題安裝與三引擎 | Gridea Pro | themes | 2 | Jinja2／Go／EJS | Missing。相容層待決策 | P2 |
| GP-017 | 首頁文章頁歸檔 | Gridea Pro | deployment | 1 | 完整靜態路由 | Partial：v2 有首頁、文章、歸檔；分頁未做 | P0 |
| GP-018 | 標籤分類歸檔頁 | Gridea Pro | themes | 1 | tags、categories、archives | Missing | P1 |
| GP-019 | 分頁 | Gridea Pro | themes | 1 | 列表分頁 | Missing | P1 |
| GP-020 | 404 | Gridea Pro | themes | 1 | 錯誤頁 | Verified：單元測試確認產出 404.html | P1 |
| GP-021 | RSS／Atom | Gridea Pro | seo | 1 | 訂閱源 | Partial：v2 產出 rss.xml，桌面預覽 200；無 Atom | P1 |
| GP-022 | Sitemap 與 robots | Gridea Pro | seo | 1 | sitemap.xml、robots.txt | Verified：單元測試讀取產出檔 | P1 |
| GP-023 | SEO 與 Open Graph | Gridea Pro | seo | 1 | 描述、OG、JSON-LD | Missing | P1 |
| GP-024 | llms.txt | Gridea Pro | changelog 1.3 | 2 | AI 可讀站點導覽 | Missing | P2 |
| GP-025 | PWA | Gridea Pro | pwa | 2 | manifest 與圖示 | Missing | P2 |
| GP-026 | 評論系統 | Gridea Pro | comments | 4 | 七種第三方評論 | Missing | P3 |
| GP-027 | 站內搜尋索引 | Gridea Pro | README | 1 | `/api/search.json` | Missing | P1 |
| GP-028 | 媒體庫 | Gridea Pro | cdn-media | 1 | 列表、引用、刪除保護 | Partial：列表與引用檢查已測；縮圖與重新命名未做 | P0 |
| GP-029 | 圖床與 CDN | Gridea Pro | cdn-media | 4 | S.EE、jsDelivr | Missing | P3 |
| GP-030 | 圖片 WebP | Gridea Pro | changelog | 2 | 可選壓縮轉檔 | Missing | P2 |
| GP-031 | 本地目錄匯出 | Gridea Pro | 產品行為 | 1 | 匯出靜態檔 | Partial：生成到 userData 版本目錄 | P1 |
| GP-032 | GitHub Pages 發布 | Gridea Pro | github-pages | 4 | Git 推送產物 | Blocked：無批准目標與憑證 | P1 |
| GP-033 | Netlify／Vercel | Gridea Pro | deployment | 4 | API 部署 | Missing | P2 |
| GP-034 | Cloudflare／EdgeOne／ESA | Gridea Pro | changelog 1.4 | 4 | 靜態上傳 | Missing | P2 |
| GP-035 | Coding Pages | Gridea Pro | deployment | 4 | Git 部署 | Missing | P3 |
| GP-036 | SFTP／FTP | Gridea Pro | deployment | 4 | 檔案傳輸 | Missing | P2 |
| GP-037 | 發布確認與日誌 | Gridea Pro | deployment | 1 | 狀態、失敗、重試 | Missing | P1 |
| GP-038 | 自訂網域 | Gridea Pro | deployment | 1 | CNAME／網域設定 | Missing | P2 |
| GP-039 | 應用內全文搜尋 | Gridea Pro | README | 1 | 搜尋文章 | Partial | P0 |
| GP-040 | Gridea 遷移 | Gridea Pro | migration | 1 | 相容舊站 | Partial：子集只讀匯入 | P1 |
| GP-041 | AI 助手 | Gridea Pro | README | 4 | 續寫、摘要、多模型 | Missing。需金鑰與安全決策 | P3 |
| GP-042 | MCP 伺服器 | Gridea Pro | README | 6 | 42 工具 | Missing | P3 |
| GP-043 | 介面多語言 | Gridea Pro | README | 3 | 11 語言 | Missing：目前繁中 | P2 |
| GP-044 | 自動更新 | Gridea Pro | README | 3 | 應用更新 | Missing | P3 |
| GP-045 | 系統匣 | Gridea Pro | changelog 1.4 | 3 | 關閉後常駐 | Missing | P3 |
| GP-046 | 文章 SEO 描述與摘要 | Gridea Pro | seo | 1 | 每篇描述 | Missing | P1 |
| GP-047 | 批次管理 | Gridea Pro | first-post | 1 | 批次操作文章 | Missing | P2 |
| GP-048 | static 目錄原樣發布 | Gridea Pro | changelog | 2 | 驗證檔等 | Missing | P2 |
| FOL-001 | v1 站點讀寫與重啟 | Folio | 現有產品 | 1 | 既有閉環 | Verified：本輪 macOS 桌面回歸通過 | P0 |
| FOL-002 | 生成失敗不冒充成功 | Folio | 現有產品 | 1 | 失敗關閉預覽 | Verified：既有桌面回歸仍通過 | P0 |
| FOL-003 | 發布邊界 | Folio | 本輪定位 | 1 | 預設不公開整個知識庫 | Verified：未標記 publish 的筆記不出現在首頁 | P0 |
| FOL-004 | 知識文件轉文章 | Folio | 本輪定位 | 1 | 選擇哪些文件進站 | Partial：以 publish 標記控制，無獨立轉換精靈 | P0 |
| FOL-SYNC | 獨立同步替代 | Folio | 替代 OBS-044 | 1 | 本地備份、資料夾／Git 適配、衝突保留雙方 | Missing | P1 |
| FOL-PLG | Folio 外掛 API | Folio | 替代 OBS-046 | 6 | Manifest、權限、命令、隔離 | Missing | P2 |
| FOL-WS | 回收站 | Folio | Phase A | 1 | 刪除可還原 | Verified：單元測試刪除後還原原文 | P0 |
| FOL-IDX | 可重建索引 | Folio | Phase A | 1 | 索引損壞不丟原文 | Verified：索引只讀 Markdown；100／1000／10000 檔實測 | P0 |

## 驗收與測試通則

- 驗收：使用者能在隔離工作區完成該列描述的操作，磁碟內容與畫面一致。
- 測試：真實暫存目錄單元／整合測試；涉及桌面流程時跑 `tests/desktop.mjs`。
- 證據：命令、退出狀態、必要時產物路徑。未跑標 Unverified。

## 目前統計

2026-12-29 本輪結束時，以本表 Folio 欄人工重算：

- Verified：OBS-001、OBS-002、GP-014、GP-020、GP-022、FOL-001、FOL-002、FOL-003、FOL-WS、FOL-IDX
- 其餘仍為 Partial、Implemented、Missing、Blocked 或 Not Applicable
- 不得把 Partial／Implemented 算成完成

證據見 VERIFICATION.md。
