# Folio 架構與決策紀錄

**產品負責人於本輪批准 ADR 01–04。首發 macOS ARM64，後續 Windows x64、Linux x64。採 Electron、React、TypeScript、Vite、Forge、Vitest、Playwright、ESLint、Prettier。模組化單體，Markdown + YAML 檔頭 + JSON，markdown-it 自有生成層。下表保留比較紀錄。** 評估依據是離線完成一篇文章從儲存到預覽的成本、資料可攜性與可驗證性。實測結果見 STATUS，以下成本比較保留初始評估。

## ADR 01　先在哪裡交付

| 首發選項 | 可驗證性、打包與維護成本 |
|---|---|
| Linux x64 | 本工作區同平台，可先驗證真實檔案及桌面流程。首件用解壓版，記錄發行版和系統庫。需在乾淨桌面複測，不能推論所有發行版皆可用。 |
| Windows x64 | 若負責人日常用 Windows，建議改為首發。需 Windows 測試機，覆蓋鎖檔、保留名稱、大小寫和簽章警告。 |
| **macOS arm64** | 若主要用 Mac，先安排原生機。需核對目錄授權、簽章與公證，發行成本較高。 |

首發以負責人能親自驗收為優先。順序 macOS → Windows → Linux，行動端另評估沙盒檔案授權與觸控流程。共用資料規格、案例與純邏輯。Electron 僅覆蓋桌面。各平台分發前另查系統元件再分發條款和簽章資格。

## ADR 02　桌面與工具鏈

| 選項 | 成本與授權 | 驗證、包裝與維護 |
|---|---|---|
| **Electron + TypeScript + React + Vite** | UI 與本地服務共用語言，初期成本低。TypeScript 為 Apache-2.0，其餘列名項目 MIT | Forge 打包，Playwright 可試驗桌面流程，需原生啟動複核。內含 Chromium，包體、記憶體及安全更新負擔較大。 |
| Tauri 2 + Rust + 同一 UI | 核心 MIT 或 Apache-2.0，需維護雙語言與 IPC 型別。此機缺 Rust 和 WebKitGTK 4.1 開發資訊 | 可用 Rust 測試核心，通常可縮小分發包。系統 WebView、輸入法和自動化須逐平台驗證。 |

若安裝體積是硬限制，先以相同空視窗比較兩者的包體、冷啟動與閒置記憶體再定案。授權僅列直接項目，鎖版後核對傳遞依賴、Chromium notices、字型及主題資產。

### 責任與信任邊界

- 單一桌面工程。React 持有選取、編輯緩衝和操作狀態。隔離 renderer，開啟 sandbox 和 contextIsolation，關閉 Node 整合。preload 僅暴露具名操作，主程序驗證發送者、工作區代號、版本與輸入，拒絕任意路徑或命令。
- 應用層安排開站、保存、生成及取消。純領域層檢查文章、識別碼與連結規則。檔案系統、目錄選擇、生成、預覽各有獨立邊界。耗時生成交給工作執行緒。日後發布只接收已驗證的產物與平台憑證引用。
- 失敗回傳操作、錯誤碼、可修復原因與建議。權限錯誤改選位置，版本衝突另存，結果不明先讀回。日誌只留操作 ID、階段、耗時與錯誤碼，排除正文、完整路徑和憑證。

## ADR 03　哪份資料算準

| 選項 | 成本、測試和長期影響 |
|---|---|
| **Markdown + 檔頭** | 文字格式免原生資料庫打包，容易備份、比較和跨平台搬移。須測試解析往返、重複 ID 與大量文件掃描。 |
| SQLite 為主、Markdown 匯出 | SQLite 核心屬公有領域，交易和查詢較強。需維護 schema、備份、匯出一致性及驅動授權與平台包裝。外部修改匯出檔不會自行生效。 |

建議 v1 以 UTF-8 的 site.json 保存格式版本、站點 ID、標題、主題與簡介。posts/ 下每篇以穩定 UUID 命名，Markdown 內 YAML 檔頭保存 ID、標題、slug 與更新時間，正文留在同檔。檔名與 ID 不符、未知格式或重複路由時停止相關寫入，保留原文。只解析受限純資料，禁自訂標籤，未知欄位若無法無損保留則唯讀。media/ 保存原圖。分類、標籤與選單分別寫入 categories.json、tags.json、menus.json；文章仍以名稱字串引用分類與標籤，改名或刪除時同步改寫相關文章。列表由掃描重建，初期無資料庫。最近位置與站點 ID 屬裝置偏好，寫在應用 userData 的 recent.json，不寫進站點目錄。備份站點需包含上述來源與清單檔。

明確手動保存。新站只在空目錄建立，新檔排他建立。限制相對路徑，拒絕越界、符號連結及平台保留名，對 Unicode 正規化和大小寫碰撞提示改名。站內寫入序列化，核對開啟時摘要，同目錄暫存、同步、替換前再核對並保留可恢復舊版。讀回一致才顯示已保存。外部程序仍可能在檢查後改寫，首版只支援本機單寫者，需測試競爭與中斷恢復。失敗保留編輯緩衝，離開時提供保存、放棄、取消。

## ADR 04　如何生成和預覽

| 選項 | 取捨 |
|---|---|
| **markdown-it（MIT）+ 自有薄層** | 共用 Node 執行環境，免分平台附帶生成器。只維護路由、轉義、基礎模板和資產。用固定內容比對輸出及實際 HTTP 回應。擴展主題會增加維護量。 |
| Hugo（Apache-2.0） | 主題與站點功能成熟。需映射工作區、分平台打包和校驗二進位、核對附帶授權、固定版本並測試子程序退出、取消和設定相容性。 |

只讀取已保存快照，未保存先提示。建立獨立版本目錄，輸出首頁、文章頁和白名單資產。禁 Markdown 原始 HTML，轉義元資料，限制 URL 協議，禁止遠端腳本。驗證連結、圖片和來源版本後才更新成功版本指標。失敗或取消保留舊版並標示時間與過期狀態，來源變更時使預覽失效。

預覽用外部瀏覽器，只在 loopback 隨機埠提供本次產物，限制 Host、隨機會話路徑、GET/HEAD 和清單內資源。禁索引、越界、腳本與外部請求，設 CSP，關站即停。文章頁無 IPC 或應用權限。

## 編輯體驗草案

以作者校稿時最常問的「這次修改已出現在網站嗎」組織畫面。將保存與生成版本並列，避免單一綠點混淆兩者。

    站點名     已保存 14:32     預覽仍為 14:20     重新生成
    文章列表 │ 標題
             │ Markdown 正文
             │ 具體錯誤與恢復操作

寬窗左側為 Material 3 Expressive 擴展導航欄，窄於 600dp 改為底部導航列。界面採官方色彩、字級、圓角與元件解剖：主色 #6750A4、表面 #FEF7FF、表面容器 #F3EDF7、錯誤紅 #B3261E。圖示使用本機 Material Symbols Rounded，拉丁字使用本機 Roboto；中文回退系統字體。Material Symbols 為 Apache 2.0，Roboto 為 SIL OFL 1.1。正文 16px / 1.7。狀態兼用文字，正文對比至少 4.5:1。驗證 Tab 順序、焦點可見、中文組字、平台保存快捷鍵及縮放。

## 可延後決策

本機流程免帳戶。Phase 5 優先評估 GitHub Pages 隔離測試站，需服務帳戶與最小權限，憑證交系統保管。開源建議 MIT，待權利人確認前不加入 LICENSE。建議採 SemVer 預發行版、平台與架構分包、附校驗值、變更與備份說明。正式簽章和發布另審。

查考 [Electron 安全](https://www.electronjs.org/docs/latest/tutorial/security)、[Forge](https://www.electronforge.io/)、[Tauri 前置需求](https://v2.tauri.app/start/prerequisites/)、[markdown-it](https://github.com/markdown-it/markdown-it)、[Hugo](https://github.com/gohugoio/hugo)。

## 已實現邊界

main.ts 協調應用操作，preload 僅暴露一個有白名單的動作入口。api.ts 提供共享型別，posts.ts 處理文章驗證與存取，store.ts 處理工作區與媒體，catalog.ts 處理分類、標籤與選單，prefs.ts 保存上次工作區。啟動時主程序重讀 recent.json 指向的 site.json，核對站點 ID 後才進入主界面。worker.ts 獨立生成，artifact.ts 查核檔案與 SHA-256，preview.ts 按次核對回應。媒體只接受受限圖片格式，仍被文章引用時拒絕刪除。界面字型與圖示分別來自本機 `@fontsource/roboto`（SIL OFL 1.1）與 `material-symbols`（Apache 2.0），不向外部網域請求。遷移依 [MIGRATION](MIGRATION.md)。目前無持久日誌或遠端發布功能。單機單寫者限定，不支援多人同時編輯或不受信任的同步目錄。
