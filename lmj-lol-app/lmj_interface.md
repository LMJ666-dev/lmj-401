# 接口文档 lmj_interface.md

<!--
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-11
  使用大模型：GLM-5.3-Flash
  功能名称：三级项目接口文档
-->

所有接口前缀 `http://127.0.0.1:8401`，统一响应 `{code, msg, data}`（`code=0` 成功）。除标注外均为 GET。鉴权接口需请求头 `Authorization: Bearer <token>`。

## 公开接口

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| /api/health | GET | 健康检查（status/database/connected/databaseVersion/port/time） |
| /api/db-test | POST | 真实数据库连接测试 `{username,password}`，错误密码返回 code=1 |
| /api/news | GET | 新闻列表（分页 page/size，搜索 kw） |
| /api/gallery | GET | 图文鉴赏列表 |
| /api/categories/list | GET | 文章分类 |
| /api/site/overview | GET | 站点统计 |
| /api/articles/list | GET | 文章列表（page/size/category/kw） |
| /api/articles/search | GET | 文章搜索 |
| /api/articles/detail?id= | GET | 文章详情（detail.html 用 URLSearchParams 传参） |
| /api/articles/recommend | GET | 推荐文章 |
| /api/articles/:id/like | POST | 文章点赞 |
| /api/banners | GET | 发现页轮播图 |
| /api/matches | GET | 电竞赛程 |
| /api/runes/rank?tier= | GET | 符文排行（综合/白银/黄金/棱彩） |
| /api/esports/list?type= | GET | 电竞板块数据（quiz_banner/quiz/discuss/video） |
| /api/messages/list | GET | 消息会话列表 |
| /api/friends/list | GET | 好友列表 |
| /api/shop/list?category= | GET | 商城商品 |
| /api/profile/dynamics?type= | GET | 我的-动态列表 |
| /api/profile/data?key= | GET | 我的板块数据（assets/ability_top/jungle/mid/adc/support/moments/stats_recent） |
| /api/mates/apply | POST | 搭子申请（选项+授权状态入库） |
| /api/mates/requests | GET | 搭子申请记录 |
| /api/ai/chat | POST | AI 对话（服务端调用模型，失败走本地关键词兜底） |

## 用户接口

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| /api/user/captcha | GET | SVG 图形验证码，返回 `{id, svg}`，一次性 5 分钟 |
| /api/user/register | POST | 注册 `{username,password,email,captchaId,captchaCode}`，成功直接返回 `{token,user}` |
| /api/user/login | POST | 登录，同上参数，返回 `{token,user}` |
| /api/user/logout | POST | 退出（需鉴权） |
| /api/user/profile | GET | 当前用户信息（需鉴权） |
| /api/user/favorites | GET | 收藏列表（需鉴权） |
| /api/user/favorites/toggle | POST | 收藏/取消收藏（需鉴权） |

## 后台接口（需管理员，未登录 401 / 普通用户 403）

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| /api/admin/stats/overview | GET | 仪表盘：totals/categoryDist/weekTrend/topArticles |
| /api/admin/articles | GET/POST | 文章分页列表（page/size/kw）/ 新增 |
| /api/admin/articles/:id | PUT/DELETE | 修改 / 删除 |
| /api/admin/categories | GET/POST | 分类列表 / 新增 |
| /api/admin/categories/:id | PUT/DELETE | 修改 / 删除 |
| /api/admin/users | GET/POST | 用户列表 / 新增 |
| /api/admin/users/:id | PUT/DELETE | 修改 / 删除 |

## 安全机制

- 密码 PBKDF2-SHA256 加盐 120000 次迭代，接口永不返回 password/salt。
- 图形验证码一次性校验，用后即删，不区分大小写。
- 会话 24 小时过期；数据库用户行到公开字段的映射统一收敛在 `lmj_mapUser`。
