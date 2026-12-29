# Folio 交接紀錄

## 目前交接 · 0.1.0-dev

本輪：啟動時依 userData 的 recent.json 還原上次工作區，並核對 site.json 的站點 ID。主界面改為 Material 3 Expressive：擴展導航欄、Material Symbols 圖示、FAB、搜尋列與列表。分類、標籤、選單寫入站點清單檔；媒體可列出與刪除；主題頁可改站名、簡介與內建主題。Linux 上 `npm run check` 通過。macOS ARM64 仍 Not Verified。

**P5-002 Blocked，P6-002 已交叉打包，P6-003 等待目標設備。** 本輪已實作工作區還原與固定側欄，Linux 工程檢查見下方。未推送、未部署、未簽章。人工待確認。最新狀態優先於下方歷次紀錄。

| 階段 | 結論 | 未驗證或限制 |
|---|---|---|
| 0 | ADR 01–04 已批准 | 開源授權、遠端服務未定 |
| 1–2 | Linux 真實工作區、重啟、生成與本機預覽回歸通過 | macOS ARM64 Not Verified。未做真實斷電、磁碟滿、系統選檔器和外部瀏覽器啟動測試 |
| 3 | 分類、標籤、選單、媒體刪除、主題配置與固定側欄已實作 | 全面無障礙與 macOS 實機仍待驗收 |
| 4 | 兩種 YAML 子集的自製 fixture 驗證通過 | 無真實使用者站點驗收。舊連結、封面、主題等不轉換 |
| 5 | 清單核對通過 | 缺獲批准的服務、隔離目標與授權。無遠端部署實作或成功證據 |
| 6 | Linux x64 打包回歸通過，Mac ARM64 套件結構已驗 | 未實測 Mac、Windows，未做升級、簽章與公證。尚不適合發布 Alpha |

### P6-002 最終工程審查

以 167ed41 的 git archive 乾淨目錄執行 npm ci、npm audit（0 項）、npm run check（ESLint、tsc、Vite、esbuild、13 項 Vitest、Playwright 通過）。Electron 42.11.18 官方兩平台壓縮檔比對 npm checksums.json 後本機解壓，Forge 使用 FOLIO_ZIPS。npx electron-forge package 後以 BINARY 執行 node tests/desktop.mjs 通過。原始碼與 Linux 包各兩次真實啟動。僅原生目錄選擇與取消退出對話框由測試代答。檢查 560×520 視窗、萬字中文輸入、HTTP 回應與竄改拒讀。

npx electron-forge package --platform=darwin --arch=arm64 通過。file 確認 Mach-O 64-bit arm64，asar list 核對 main、preload、worker 與介面資產。unzip -tq 通過。Folio-macOS-arm64-dev.zip SHA-256 為 ed772cf3e4d56b39bfe9f88fdd28a49a79b5fdf22b3267f5079e6f0131fe12e3。

已審查單寫者保護、衝突、備份、草稿排除、受限 IPC、loopback 預覽及匯入隔離。仍有同步讀寫造成大站卡頓、外部並行寫入競爭、快照和備份累積、首次建站中斷留下部分目錄的風險。未做效能基準、無歷史版本一鍵恢復。ESLint 9 已停止維護，原生依賴若增加需重驗 tar 覆寫。正式發布前核對所有再分發授權。下一步依 [人工清單](ACCEPTANCE.md) 在 Apple Silicon 驗證，另確認發布目標，切勿提供明文憑證。

### 提交索引

- f949e37 :memo: P0-002 P0-004 record approved Apple Silicon architecture
- 74056cb :sparkles: P1-001 建立可重啟的桌面骨架
- 83afba7 :sparkles: P1-002 建立與重開站點
- 58f4674 :sparkles: P1-003 以 Markdown 檔頭重建文章列表
- 46d2e0a :sparkles: P1-004 編輯保存並驗證重啟讀回
- c30c69b :sparkles: P1-005 拒寫與中斷恢復及取消離開回歸
- 9e0e7f4 :sparkles: P2-001 隔離生成目錄與基礎主題
- 242c9bc :sparkles: P2-002 輸出文章導航與本機圖片
- 9e01c79 :sparkles: P2-003 背景生成與限本機 HTTP 預覽
- 4797560 :sparkles: P2-004 生成失敗關閉舊預覽並驗證重試
- 63ee27b :sparkles: P3-001 草稿隔離與頁面導航分類標籤搜尋
- 3d16811 :sparkles: P3-002 匯入圖片並持久化站名及主題
- 122a333 :sparkles: P3-003 窄窗長文與快捷鍵回歸
- 02116b3 :sparkles: P4-001 核對兩種來源格式並唯讀掃描
- 9b798c8 :sparkles: P4-002 報告後匯入獨立新站與媒體
- 33cccbb :sparkles: P4-003 桌面匯入回歸與原站核對
- 61e8f39 :sparkles: P5-001 生成清單與產物完整性預檢
- 167ed41 :sparkles: P6-001 限縮桌面 IPC 來源並逐次驗證預覽回應

P6-002 的提交可用 git log -1 --oneline --grep=P6-002 查詢。

## 歷史進度


P0-001 至 004 已審查。產品負責人批准 ADR 01–04，git diff --check 與來源比對通過。首項實作為 P1-001。全程 macOS ARM64 真機 Not Verified，人工驗收留到最後。各列提交以 TODO ID 查 git log --oneline --grep=ID。


## 初始化證據與限制（歷史快照）

- 路徑 /workspace/Folio。uname -sm 與 /etc/os-release 顯示 Debian 13 Linux x86_64。git --version、node -v、npm -v 分別為 2.56.1、24.22.3、11.19.1。
- rustc -V 找不到命令，pkg-config --modversion webkit2gtk-4.1 查無套件。npm 預設快取建立失敗，改用 npm view 套件名 version license engines --cache /tmp/folio-npm --fetch-retries=0 成功。電子桌面候選 electron 45.8.2 與 @electron-forge/cli 8.1.2 分別要求 Node ≥22.12、≥22.13。另查 react、vite、typescript、markdown-it，現有 Node 符合上述套件宣告。僅查登錄資訊，未鎖版或安裝。
- Python 3 以 pathlib 比對 docs/source 與原附件，並檢查 Markdown 相對連結的目標存在。未驗證外部連結。未進行應用構建、單元、整合、桌面端到端或回歸測試，因尚無工程。沒有 UI 截圖、效能或安裝證據。
- 手冊引用的 05-BUGFIX.md 未附，未推定其內容。現有手冊已涵蓋高風險停損。此缺件不妨礙方案審閱。

## 已選工程策略

採 Electron，使用 npm 鎖檔與 npm ci 重建，Prettier、ESLint、TypeScript strict 檢查後以 Vite 構建介面、Forge 封裝。Vitest 檢查純邏輯與真實臨時目錄，Playwright 配合原生打包版人工檢查。各平台分開留存命令、退出狀態與產物校驗值。日誌採本機輪替與脫敏，交付時提供實際位置。每 TODO 小型本地提交，先檢查差異與測試，回退用反向提交並另保護使用者資料。未批准不推送。

- P1-001 · 建立可重啟的桌面骨架。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。Forge Linux 包實際重開兩次。官方 Electron zip 由 curl 取得並比對 npm 內 SHA256。 下一步 P1-002。前一提交 f949e37。

- P1-002 · 建立與重開站點。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。只替換原生選目錄對話框，實際磁碟讀寫。 下一步 P1-003。前一提交 74056cb。

- P1-003 · 以 Markdown 檔頭重建文章列表。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。驗證 YAML 往返及衝突拒寫。 下一步 P1-004。前一提交 83afba7。

- P1-004 · 編輯保存並驗證重啟讀回。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P1-005。前一提交 58f4674。

Phase 1 審查以單寫者本機目錄為界。同步掃描大型站點可能卡頓，外部程式同時寫入仍有競爭風險。目錄選擇與離開確認以測試替身回覆，檔案、IPC、重啟皆真實。

- P1-005 · 拒寫與中斷恢復及取消離開回歸。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P2-001。前一提交 46d2e0a。

- P2-001 · 隔離生成目錄與基礎主題。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P2-002。前一提交 c30c69b。

- P2-002 · 輸出文章導航與本機圖片。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P2-003。前一提交 9e0e7f4。

- P2-003 · 背景生成與限本機 HTTP 預覽。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P2-004。前一提交 242c9bc。

Phase 2 審查 · 背景程序產生獨立版本，預覽只讀清單，保存及生成前關閉舊服務。編譯時內嵌生成依賴，無外部生成器。未提供取消、歷史目錄清理或站外編輯監看。

- P2-004 · 生成失敗關閉舊預覽並驗證重試。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P3-001。前一提交 9e01c79。

- P3-001 · 草稿隔離與頁面導航分類標籤搜尋。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P3-002。前一提交 4797560。

- P3-002 · 匯入圖片並持久化站名及主題。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P3-003。前一提交 63ee27b。

Phase 3 審查 · 檢查 560×520 真實視窗與萬字輸入、快捷鍵及搜尋。草稿不出站，頁面按更新時間進入導航。媒體只提供匯入及生成引用，未提供重新命名或刪除。

- P3-003 · 窄窗長文與快捷鍵回歸。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P4-001。前一提交 3d16811。

- P4-001 · 核對兩種來源格式並唯讀掃描。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。詳見 MIGRATION.md。 下一步 P4-002。前一提交 122a333。

- P4-002 · 報告後匯入獨立新站與媒體。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P4-003。前一提交 02116b3。

Phase 4 審查 · 已測自製資料與桌面匯入。只承諾 MIGRATION 列出的子集。大型匯入為同步且逐篇檢查，可能暫停回應。中斷後保留部分新站，使用另一空資料夾重試。

- P4-003 · 桌面匯入回歸與原站核對。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P5-001。前一提交 9b798c8。

P5-002 Blocked · 無已批准發布方式或隔離服務端目標。不得以本機預覽或產物檢查代替發布。P6 僅先做獨立打包與回歸。

- P5-001 · 生成清單與產物完整性預檢。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。npm audit 從 25 項降至 0。Forge 8，node-gyp 的 tar 覆寫至 8.2.3。 下一步 P5-002。前一提交 33cccbb。

- P6-001 · 限縮桌面 IPC 來源並逐次驗證預覽回應。Linux x64 執行 npm run check 通過（ESLint、tsc、Vite、esbuild、Vitest、Playwright Electron 兩次啟動）。 下一步 P6-002。前一提交 61e8f39。
