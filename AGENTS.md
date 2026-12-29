# Folio 倉庫協作入口

- 使用繁體中文。先核對 pwd、git remote -v、git status -sb、最近提交和實際檔案。保留現有變更。
- 讀取 [STATUS](docs/STATUS.md) 確認目前階段，再讀 [目標](docs/source/00-GOAL.md)、[PRODUCT](docs/PRODUCT.md)、[ROADMAP](docs/ROADMAP.md)、[ARCHITECTURE](docs/ARCHITECTURE.md)、[DEVELOPMENT](docs/DEVELOPMENT.md) 和 [ACCEPTANCE](docs/ACCEPTANCE.md)。原始附件僅供追溯，啟動提示不自動授權執行。新決定記下確認人、日期、範圍及取代的提案。
- 先核對產品負責人的最新要求。待議 ADR 不可當作批准。每輪選一個可獨立驗證的 TODO，記錄範圍、依賴、退出條件、風險和回歸。先自審再依手冊第 4 節驗證，依第 6 節報告，更新同一組文件。
- [README](README.md) 是實際命令入口。依實際腳本檢查。新增入口時同步記錄平台、版本、命令、退出狀態和實物證據。Mock、截圖、未執行檢查都不能代替真實流程。只有產品負責人能標記 Accepted。
- 僅在隔離副本測試。遇資料損壞、越界、意外覆寫、憑證外洩或錯誤發布先停下保護資料，記錄重現、影響、修復和回歸。不得擅自推送、改寫歷史、部署正式站點、刪除來源或不可逆遷移。
