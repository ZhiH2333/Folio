# Folio 交接狀態

目前停在 Phase 0 方案審閱。人工驗收待確認，未授權進入實作。沒有產品程式碼或已支援平台。

| TODO | 狀態 | 證據或待辦 |
|---|---|---|
| P0-001 | Verified | 以 GitHub 核對 ZhiH2333/Folio，git clone 回報空倉庫，git remote -v 與 git status -sb 確認 origin、main 和初始無提交。目標設備仍待指定。 |
| P0-002 | Blocked | [ADR 01 至 04](ARCHITECTURE.md) 等候產品負責人決定 |
| P0-003 | Verified | 五份附件逐位元組比對及 Markdown 本地連結檢查通過。限文件範圍。 |
| P0-004 | In progress | 下列策略待技術選型確認，尚無工具配置 |

## 本輪證據與限制

- 路徑 /workspace/Folio。uname -sm 與 /etc/os-release 顯示 Debian 13 Linux x86_64。git --version、node -v、npm -v 分別為 2.56.1、24.22.3、11.19.1。
- rustc -V 找不到命令，pkg-config --modversion webkit2gtk-4.1 查無套件。npm 預設快取建立失敗，改用 npm view 套件名 version license engines --cache /tmp/folio-npm --fetch-retries=0 成功。電子桌面候選 electron 45.8.2 與 @electron-forge/cli 8.1.2 分別要求 Node ≥22.12、≥22.13。另查 react、vite、typescript、markdown-it，現有 Node 符合上述套件宣告。僅查登錄資訊，未鎖版或安裝。
- Python 3 以 pathlib 比對 docs/source 與原附件，並檢查 Markdown 相對連結的目標存在。未驗證外部連結。未進行應用構建、單元、整合、桌面端到端或回歸測試，因尚無工程。沒有 UI 截圖、效能或安裝證據。
- 手冊引用的 05-BUGFIX.md 未附，未推定其內容。現有手冊已涵蓋高風險停損。此缺件不妨礙方案審閱。

## 候選工程策略

若採 Electron，使用 npm 鎖檔與 npm ci 重建，Prettier、ESLint、TypeScript strict 檢查後以 Vite 構建介面、Forge 封裝。Vitest 檢查純邏輯與真實臨時目錄，Playwright 配合原生打包版人工檢查。各平台分開留存命令、退出狀態與產物校驗值。日誌採本機輪替與脫敏，交付時提供實際位置。每 TODO 小型本地提交，先檢查差異與測試，回退用反向提交並另保護使用者資料。未批准不推送。

下一步只在確認後啟動 P1-001，驗證最小視窗的構建、打包、啟動、退出與再開。若缺少目標平台或桌面依賴，記錄受阻檢查，不以網頁預覽代替桌面驗收。
