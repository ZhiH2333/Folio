# Folio

讓個人作者在自己的資料夾裡管理 Markdown 知識庫，並只把明確標記的內容生成靜態網站、在本機預覽。可試用 Gridea 子集匯入，尚無遠端發布。對標進度見 `docs/parity/FEATURE_MATRIX.md`。

**開發版**。首發目標為 Apple Silicon，實測狀態見 STATUS。請用 Node.js 24 和 npm 11，在根目錄執行 `npm ci` 後以 `npm start` 啟動。使用 `npm run check` 執行靜態檢查、構建、測試及桌面回歸（需圖形環境）。`npm run package` 產生當前平台未簽章的本機包。

## 審閱與接續

1. 先看[當前狀態](docs/STATUS.md)與[架構提案](docs/ARCHITECTURE.md)，查閱已批准的四項選擇。
2. 對照[產品需求](docs/PRODUCT.md)與[里程碑](docs/ROADMAP.md)，按[驗收清單](docs/ACCEPTANCE.md)記錄結論。
3. 後續開發從[協作入口](AGENTS.md)及[開發與驗收手冊](docs/DEVELOPMENT.md)開始。[原始資料](docs/source/)保留 00 至 04 的輸入版本。

在倉庫根目錄執行 `git status -sb` 查看分支和變更，執行 `git diff --check HEAD` 檢查已追蹤文件的未提交差異。這些檢查只涵蓋 Git 工作樹。

## macOS ARM64 開發版

[操作與恢復](docs/ACCEPTANCE.md) · [格式界線](docs/MIGRATION.md)

使用 Apple Silicon 原生終端機，先確認 `node -p process.arch` 輸出 arm64。首次執行需網路下載 npm 依賴與 Electron。使用 `npm run package -- --platform=darwin --arch=arm64` 可在 out/Folio-darwin-arm64 取得開發包。跨平台打包僅確認檔案結構，未驗證 Mac 可執行性。若系統拒絕開啟，請保留安全設定並使用本地原始碼啟動。尚無簽章、公證或自動更新。

Linux 測試環境可設 DISPLAY 指向 Xvfb。若已取得與套件校驗值相符的官方 Electron ZIP，可將 FOLIO_ZIPS 指向其目錄供 Forge 使用。測已打包的執行檔時以 BINARY 指向其絕對路徑，執行 `node tests/desktop.mjs`。此測試以臨時目錄取代原生對話框的回答，會建立隔離站點。
