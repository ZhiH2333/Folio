# Folio

讓個人作者在自己的資料夾裡寫 Markdown、生成靜態網站並在本機預覽。未來再支援遷移與發布。

**開發版**。首發目標為 Apple Silicon，實測狀態見 STATUS。請用 Node.js 24 和 npm 11，在根目錄執行 `npm ci` 後以 `npm start` 啟動。使用 `npm run check` 執行靜態檢查、構建、測試及桌面回歸（需圖形環境）。`npm run package` 產生當前平台未簽章的本機包。

## 審閱與接續

1. 先看[當前狀態](docs/STATUS.md)與[架構提案](docs/ARCHITECTURE.md)，查閱已批准的四項選擇。
2. 對照[產品需求](docs/PRODUCT.md)與[里程碑](docs/ROADMAP.md)，按[驗收清單](docs/ACCEPTANCE.md)記錄結論。
3. 後續開發從[協作入口](AGENTS.md)及[開發與驗收手冊](docs/DEVELOPMENT.md)開始。[原始資料](docs/source/)保留 00 至 04 的輸入版本。

在倉庫根目錄執行 `git status -sb` 查看分支和變更，執行 `git diff --check HEAD` 檢查已追蹤文件的未提交差異。這些檢查只涵蓋 Git 工作樹。
