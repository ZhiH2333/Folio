# 唯讀格式調研與支援界線

| 調研快照 | 可核對位置 | 觀察 |
|---|---|---|
| [Gridea 0.9.3](https://github.com/getgridea/gridea/tree/48e4ab5) MIT | public/default-files/posts、src/server/posts.ts | posts/*.md，YAML 標題、日期、標籤、發布、隱藏及封面 |
| [Gridea Pro](https://github.com/Gridea-Pro/gridea-pro/blob/3d0d3da/backend/internal/repository/post_repo.go) GPLv3 | post_repo.go 43–56、75–95、244–246 行 | 增加 categories、tag_ids、createdAt 等。支援界線按提交，不推定發行版相容。 |

只研究格式。測試採自製內容，無第三方程式或主題。只處理平面 posts、陣列標籤與分類，以及正文直接引用的 /post-images/ 單層本地圖片。舊路由、時間、封面、置頂、主題、SEO、設定與 ID 不轉換。隱藏、未發布項目轉草稿。來源保留，另建空目錄。正式使用前須另查原站授權與完整備份。
