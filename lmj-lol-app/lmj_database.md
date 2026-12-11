# 数据库设计文档 lmj_database.md

<!--
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-11
  使用大模型：GLM-5.3-Flash
  功能名称：三级项目数据库设计文档
-->

数据库名 `lmj_lol_app`（MySQL 8.0，utf8mb4）。服务首次启动时自动 `CREATE DATABASE IF NOT EXISTS` 并建全部 16 张表；种子数据使用 `INSERT IGNORE`，重启服务不会产生重复数据。完整导出见项目根目录 `database.sql`。

## 表清单（16 张）

| 表名 | 用途 | 关键字段 |
| --- | --- | --- |
| lmj_users | 用户（含管理员） | lmj_username / lmj_password / lmj_salt / lmj_email / lmj_avatar / lmj_role |
| lmj_categories | 文章分类 | lmj_name / lmj_slug / lmj_sort |
| lmj_articles | 攻略文章（详情页数据源） | lmj_title / lmj_category_id / lmj_summary / lmj_content / lmj_cover / lmj_author / lmj_views / lmj_likes / lmj_is_top / lmj_status |
| lmj_news | 新闻 | lmj_title / lmj_summary / lmj_content / lmj_source / lmj_publish_time / lmj_cover_img |
| lmj_gallery | 图文鉴赏 | lmj_title / lmj_description / lmj_img_url / lmj_category |
| lmj_favorites | 收藏关系 | lmj_user_id / lmj_article_id / lmj_favorited_at |
| lmj_banners | 发现页轮播 | lmj_title / lmj_image / lmj_link / lmj_sort |
| lmj_matches | 电竞赛程 | lmj_event / lmj_team_a / lmj_team_b / lmj_score_a / lmj_score_b / lmj_status / lmj_time_text |
| lmj_runes | 符文排行 | lmj_tier / lmj_rank / lmj_name / lmj_score / lmj_win_rate / lmj_image / lmj_heroes(JSON) |
| lmj_esports_items | 电竞板块（小测/热议/视频） | lmj_type / lmj_title / lmj_content / lmj_author / lmj_likes / lmj_image |
| lmj_messages | 消息会话 | lmj_title / lmj_preview / lmj_time_text / lmj_avatar / lmj_badge / lmj_sort |
| lmj_friends | 好友列表 | lmj_name / lmj_avatar / lmj_level / lmj_rank_text / lmj_online / lmj_status_text / lmj_subscribed |
| lmj_shop_items | 商城商品 | lmj_category / lmj_name / lmj_price / lmj_image / lmj_sort |
| lmj_dynamics | 我的-动态 | lmj_game / lmj_title / lmj_detail / lmj_avatar / lmj_date_text |
| lmj_profile_data | 我的板块 JSON 数据 | lmj_key(assets/ability_*/moments/stats_recent) / lmj_value(JSON) |
| lmj_mate_requests | 搭子申请 | lmj_choice / lmj_authorized / lmj_region / lmj_created_at |

## 设计说明

- 所有表名与业务字段统一 `lmj_` 前缀；主键 `id AUTO_INCREMENT`。
- `lmj_users` 存 PBKDF2-SHA256 哈希与独立盐，禁止明文密码。
- `lmj_runes.lmj_heroes` 与 `lmj_profile_data.lmj_value` 用 JSON 字符串承载结构化数据，接口层解析后输出。
- 查询全部使用 `?` 参数占位，杜绝 SQL 注入。
