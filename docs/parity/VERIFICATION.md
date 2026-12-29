# 驗證紀錄

環境：macOS arm64，Node 24.22.1，npm 11.19.1。日期 2026-12-29。

| 項目 | 命令 | 結果 |
|---|---|---|
| 基線單元測試 | `npm test`（改前） | 通過，13 項 |
| 型別與 lint | `npx tsc --noEmit`、`npx eslint src tests` | 通過 |
| 單元／整合 | `npx vitest run` | 通過，23 項 |
| 建置 | `npm run build` | 通過 |
| v1 桌面回歸 | `node tests/desktop.mjs` | 通過，兩次啟動 |
| v2 桌面流程 | `node tests/vault-desktop.mjs` | 通過：建立工作空間、編輯保存、標記發布、生成、預覽 RSS、搜尋 |
| 100 檔 | vitest 記錄 | createMs 329，indexMs 11，searchMs 0 |
| 1000 檔 | vitest 記錄 | createMs 3311，indexMs 37，searchMs 0 |
| 10000 檔 | vitest 記錄 | createMs 569（直接寫檔），indexMs 371，searchMs 3 |

未執行：Windows、Linux 本輪重跑、真實遠端發布、輸入法專項、10k 檔桌面啟動、Live Preview。

searchMs 為 0 表示低於 `Date.now()` 毫秒解析度，不是未測量。
