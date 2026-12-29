# 任務清單

| ID | 任務 | 依賴 | 狀態 |
|---|---|---|---|
| T0 | 研究與矩陣 | — | Implemented |
| TA1 | v2 工作空間與路徑安全 | T0 | Verified |
| TA2 | 檔案樹、建立、重新命名、移動、回收站 | TA1 | Partial：缺拖放與批次 |
| TA3 | 最近工作區與啟動還原 | TA1 | Implemented |
| TA4 | 索引重建與外部變更 | TA2 | Partial：索引已驗證，watch 未做桌面驗證 |
| TA5 | v1 相容開啟 | TA1 | Verified |
| TB1 | CodeMirror 原始碼編輯 | TA2 | Verified：桌面可輸入並保存 |
| TB2 | 預覽、閱讀、尋找、字數、大綱 | TB1 | Implemented |
| TC1 | Wiki 連結、反向連結、標籤 | TA4 | Partial |
| TD1 | 搜尋、Quick switcher、命令面板 | TA4 TB1 | Partial |
| TE1 | 發布標記與生成邊界 | TA5 | Verified |
| TG1 | 擴充靜態路由與 SEO 檔 | TE1 | Partial |
| TF1 | 媒體庫與刪除保護 | TA2 | Partial |
| TJ1 | 歷史快照還原 | TA2 | Partial：有 history 檔，無還原介面 |
| TI1 | 本地匯出；遠端發布保持 Blocked | TG1 | Partial／Blocked |
| TK1 | 最小外掛 API | TB1 | Pending |
| TZ | 回歸、效能抽樣、最終報告 | 以上 | Partial |
