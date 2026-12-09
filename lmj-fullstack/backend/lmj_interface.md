<!--
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-09
  使用大模型：Kimi-K3.1-Pro
  功能名称：后端 REST API 接口契约文档
-->

# LMJ Fullstack 后端接口文档

## 2026-12-09：初次完整实现

- 修改时间：2026-12-09（Asia/Shanghai）。
- 服务根地址：`http://127.0.0.1:8401`，默认监听 `0.0.0.0:8401`，可用 `PORT` 覆盖。
- 所有接口只返回 `{code,msg,data}`；`code=0` 表示成功，失败时 `data=null`（健康与特殊说明除外）。
- 登录、注册成功返回随机会话令牌；受保护接口请求头为 `Authorization: Bearer <token>`。
- 验证码四字符、不区分大小写、五分钟有效；每次提交校验后立即销毁，无论验证成功与否均不可重复使用。
- 文章公开字段为 `id,title,categoryId,categoryName,summary,cover,author,views,likes,isTop,status,createdAt`；详情增加 `content,favorited`。
- 用户公开字段固定为 `id,username,email,avatar,role`，任何接口均不返回密码、密码哈希或盐。
- 数据库种子图片均为 `images/ahri.jpg` 形式，不带前导 `/`，前端根页面可直接使用。

### 通用错误示例

```json
{"code":400,"msg":"请提供有效文章编号","data":null}
```

```json
{"code":401,"msg":"请先登录后再执行此操作","data":null}
```

```json
{"code":403,"msg":"仅管理员可访问后台接口","data":null}
```

```json
{"code":404,"msg":"接口不存在","data":null}
```

```json
{"code":500,"msg":"服务器内部错误，请稍后重试","data":null}
```

## 一、服务与数据库

### 1. GET `/api/health`

- 参数：无。
- 功能：HTTP 服务始终可访问；数据库断开时仍返回成功结构，`connected=false`。

响应示例：

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "status":"running",
    "database":"MySQL",
    "connected":true,
    "databaseVersion":"8.0.30",
    "port":8401,
    "time":"2026-12-09T06:14:06.000Z"
  }
}
```

### 2. POST `/api/db-test`

- 请求体：`{"username":"root","password":""}`。
- `username` 缺省或空字符串时使用 `root`；`password` 为空时使用服务端 `.env`，非空时仅用于本次真实 mysql2 连接测试。
- 响应不包含用户名、密码、哈希或盐。

成功示例：

```json
{
  "code":0,
  "msg":"数据库连接成功",
  "data":{"version":"8.0.30","host":"127.0.0.1","database":"lmj_fullstack","tableCount":6}
}
```

错误密码示例（HTTP 200，业务 `code` 非 0，便于页面显示红色错误）：

```json
{"code":1,"msg":"数据库连接失败：用户名或密码错误","data":null}
```

## 二、公开内容接口

### 3. GET `/api/news`

- 参数：无；按 `publishTime` 倒序，种子返回 8 条。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":[{
    "id":1,
    "title":"从空间放大到时域重建：游戏超分辨率技术的取舍",
    "summary":"超分辨率不仅关乎画面清晰度，也涉及历史帧信息、运动向量与界面稳定性的协同。",
    "content":"现代游戏超分辨率常见的一条路线是利用多帧信息重建高分辨率画面……",
    "source":"LMJ 图形技术观察",
    "publishTime":"2026-12-08 08:30:00",
    "coverImg":"images/kaisa.jpg"
  }]
}
```

### 4. GET `/api/gallery`

- 参数：无；按 `createTime` 倒序，种子返回 8 条。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":[{
    "id":1,
    "title":"阿狸：灵动与妖异之间",
    "description":"原画以流动尾巴和蓝紫色能量建立轮廓，人物朝向与技能光效形成清晰的视觉焦点。",
    "imgUrl":"images/ahri.jpg",
    "category":"法师原画",
    "createTime":"2026-12-07 12:00:00"
  }]
}
```

### 5. GET `/api/categories/list`

- 参数：无；按 `sort` 升序，种子返回 8 条。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":[{"id":1,"name":"版本策略","slug":"version-strategy","sort":1}]
}
```

### 6. GET `/api/site/overview`

- 参数：无。

```json
{"code":0,"msg":"操作成功","data":{"articles":16,"views":43146,"categories":8,"users":8}}
```

### 7. GET `/api/articles/list`

- 参数示例：`?page=1&size=6&categoryId=0&sort=new`。
- `categoryId=0` 表示全部分类；`sort` 仅允许 `new`、`hot`、`like`，由服务端白名单映射。
- 默认 `page=1&size=6`，每页最大 50 条。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "total":16,
    "page":1,
    "size":6,
    "list":[{
      "id":1,
      "title":"版本更新后的第一天：用三层清单建立上分计划",
      "categoryId":1,
      "categoryName":"版本策略",
      "summary":"把装备、英雄与地图改动拆成三层清单，避免只凭胜率榜匆忙更换英雄池。",
      "cover":"images/ahri.jpg",
      "author":"梁铭巨",
      "views":3280,
      "likes":268,
      "isTop":true,
      "status":"published",
      "createdAt":"2026-12-08 09:30:00"
    }]
  }
}
```

### 8. GET `/api/articles/search`

- 参数示例：`?kw=打野&page=1&size=6`。
- 对标题、摘要、正文和作者做参数化 `LIKE` 检索；响应分页结构与文章列表相同。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "total":3,
    "page":1,
    "size":6,
    "list":[{
      "id":3,
      "title":"打野前三级路线：从兵线状态决定开野顺序",
      "categoryId":2,
      "categoryName":"打野路径",
      "summary":"不要背固定刷野图，先读三路压线能力，再决定 Buff 开局与第一次gank方向。",
      "cover":"images/leesin.jpg",
      "author":"player06",
      "views":2950,
      "likes":231,
      "isTop":true,
      "status":"published",
      "createdAt":"2026-12-05 10:10:00"
    }]
  }
}
```

### 9. GET `/api/articles/detail`

- 参数示例：`?id=1`；可附带 Bearer 令牌以返回当前用户的 `favorited`。
- 每次成功读取详情都会使数据库浏览量真实加一；不存在或未发布返回 HTTP/code 404。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "id":1,
    "title":"版本更新后的第一天：用三层清单建立上分计划",
    "categoryId":1,
    "categoryName":"版本策略",
    "summary":"把装备、英雄与地图改动拆成三层清单，避免只凭胜率榜匆忙更换英雄池。",
    "cover":"images/ahri.jpg",
    "author":"梁铭巨",
    "views":3281,
    "likes":268,
    "isTop":true,
    "status":"published",
    "createdAt":"2026-12-08 09:30:00",
    "content":"版本更新后先别急着复制排行榜……",
    "favorited":false
  }
}
```

### 10. GET `/api/articles/recommend`

- 参数示例：`?id=1&limit=3`；默认 3 条，最多 10 条。
- 优先同分类，随后以其他分类的置顶、高浏览和高点赞文章补足；不包含当前文章。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":[{
    "id":8,
    "title":"亚索进阶：把风墙留给真正决定团战的技能",
    "categoryId":4,
    "categoryName":"中路对局",
    "summary":"从突进目标、风墙价值和落地站位三个环节减少亚索的无效进场。",
    "cover":"images/yasuo.jpg",
    "author":"player02",
    "views":4210,
    "likes":365,
    "isTop":true,
    "status":"published",
    "createdAt":"2026-11-26 18:20:00"
  }]
}
```

### 11. POST `/api/articles/:id/like`

- 路径示例：`/api/articles/1/like`；请求体为空。

```json
{"code":0,"msg":"点赞成功","data":{"likes":269}}
```

## 三、用户、验证码与收藏

### 12. GET `/api/user/captcha`

- 参数：无。`svg` 为可直接渲染的四字符 SVG，含四条干扰线。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{"id":"32位十六进制验证码编号","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" ...>四字符与干扰线</svg>"}
}
```

### 13. POST `/api/user/register`

- 请求示例：

```json
{
  "username":"new_player",
  "password":"example123456",
  "email":"new_player@example.com",
  "captchaId":"本次GET验证码返回的id",
  "captchaCode":"ABCD"
}
```

- 用户名允许 3-30 位字母、数字、下划线；密码 6-64 位；邮箱、验证码均校验。
- 密码经 PBKDF2-SHA256 120000 次和独立随机盐哈希后入库；成功即登录。

```json
{
  "code":0,
  "msg":"注册成功",
  "data":{
    "token":"64位十六进制会话令牌",
    "user":{"id":9,"username":"new_player","email":"new_player@example.com","avatar":"images/ahri.jpg","role":"user"}
  }
}
```

### 14. POST `/api/user/login`

- 请求示例（演示管理员）：`{"username":"admin","password":"admin123","captchaId":"本次验证码id","captchaCode":"ABCD"}`。
- 普通演示用户可使用 `player01` 和其约定演示密码；所有账号均必须提交有效验证码。
- 密码校验使用数据库独立盐和常量时间比较，错误提示不区分用户名或密码。

```json
{
  "code":0,
  "msg":"登录成功",
  "data":{
    "token":"64位十六进制会话令牌",
    "user":{"id":1,"username":"admin","email":"admin@lmj.local","avatar":"images/ahri.jpg","role":"admin"}
  }
}
```

### 15. POST `/api/user/logout`

- 请求头：`Authorization: Bearer <token>`；请求体为空；注销后令牌立即失效。

```json
{"code":0,"msg":"退出登录成功","data":null}
```

### 16. GET `/api/user/profile`

- 请求头：Bearer 令牌。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "user":{"id":2,"username":"player01","email":"player01@lmj.local","avatar":"images/akali.jpg","role":"user"},
    "favoriteCount":2
  }
}
```

### 17. GET `/api/user/favorites`

- 请求头：Bearer 令牌；按收藏时间倒序，文章字段与公开列表一致并增加 `favoritedAt`。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":[{
    "id":11,
    "title":"李青打野攻略：前期强势如何转成地图资源",
    "categoryId":2,
    "categoryName":"打野路径",
    "summary":"把李青的位移与前期作战优势落实为反野、推塔和龙区控制，而非单纯击杀数。",
    "cover":"images/leesin.jpg",
    "author":"player06",
    "views":4020,
    "likes":351,
    "isTop":true,
    "status":"published",
    "createdAt":"2026-11-20 08:40:00",
    "favoritedAt":"2026-12-08 10:05:00"
  }]
}
```

### 18. POST `/api/user/favorites/toggle`

- 请求头：Bearer 令牌；请求体：`{"articleId":1}`。
- 已收藏则取消，未收藏则新增。

```json
{"code":0,"msg":"收藏成功","data":{"favorited":true}}
```

## 四、AI 攻略问答

### 19. POST `/api/ai/chat`

- 请求体：`{"message":"李青打野前期怎样把优势转成地图资源？"}`。
- 完整配置 `LMJ_LLM_API_KEY`、`LMJ_LLM_BASE_URL`、`LMJ_LLM_MODEL` 时由服务端请求 OpenAI 兼容接口。
- 未配置或远端失败时，以参数化 `LIKE` 检索站内真实文章，回答标记为 `local`；密钥永不进入前端或响应。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "reply":"本地知识库根据提问检索到《李青打野攻略：前期强势如何转成地图资源》。核心建议是……",
    "mode":"local",
    "suggestions":[{
      "id":11,
      "title":"李青打野攻略：前期强势如何转成地图资源",
      "summary":"把李青的位移与前期作战优势落实为反野、推塔和龙区控制，而非单纯击杀数。"
    }]
  }
}
```

## 五、后台权限与统计

- 所有 `/api/admin/*` 先执行 Bearer 鉴权：无令牌或失效令牌为 401，非 `admin` 角色为 403。
- 以下示例均省略请求头，但实际请求必须带 `Authorization: Bearer <admin_token>`。

### 20. GET `/api/admin/stats/overview`

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "totals":{"articles":16,"users":8,"favorites":8,"views":43146},
    "categoryDist":[{"name":"版本策略","total":1}],
    "weekTrend":[{"day":"2026-12-03","total":0},{"day":"2026-12-09","total":0}],
    "topArticles":[{"title":"亚索进阶：把风墙留给真正决定团战的技能","views":4210}]
  }
}
```

`weekTrend` 固定补齐最近七天，`categoryDist` 覆盖八个种子分类，`topArticles` 最多五条。

## 六、后台文章 CRUD

### 21. GET `/api/admin/articles`

- 参数示例：`?kw=打野&page=1&size=10`；搜索标题、摘要、作者，包含草稿。
- `list` 项为文章公开字段加 `content`。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "total":16,
    "page":1,
    "size":10,
    "list":[{
      "id":1,"title":"版本更新后的第一天：用三层清单建立上分计划",
      "categoryId":1,"categoryName":"版本策略","summary":"版本策略摘要",
      "cover":"images/ahri.jpg","author":"梁铭巨","views":3280,"likes":268,
      "isTop":true,"status":"published","createdAt":"2026-12-08 09:30:00","content":"完整正文"
    }]
  }
}
```

### 22. POST `/api/admin/articles`

```json
{
  "title":"新的打野路线复盘",
  "categoryId":2,
  "summary":"围绕兵线与资源时间复盘开局。",
  "content":"具体正文内容",
  "cover":"images/leesin.jpg",
  "author":"梁铭巨",
  "views":0,
  "likes":0,
  "isTop":false,
  "status":"draft"
}
```

```json
{"code":0,"msg":"文章创建成功","data":{"id":17}}
```

### 23. PUT `/api/admin/articles/:id`

- 路径示例：`/api/admin/articles/17`；支持局部更新，请求示例 `{"title":"更新后的标题","status":"published"}`。
- 每次更新均校验合并后的完整字段和真实分类外键。

```json
{"code":0,"msg":"文章更新成功","data":{"affectedRows":1}}
```

### 24. DELETE `/api/admin/articles/:id`

- 路径示例：`/api/admin/articles/17`；关联收藏由外键级联删除。

```json
{"code":0,"msg":"文章删除成功","data":{"affectedRows":1}}
```

## 七、后台分类 CRUD

### 25. GET `/api/admin/categories`

- 参数示例：`?kw=打野&page=1&size=10`；搜索名称和 slug。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "total":1,
    "page":1,
    "size":10,
    "list":[{
      "id":2,"name":"打野路径","slug":"jungle-paths","sort":2,
      "createdAt":"2026-11-01 09:05:00","articleCount":3
    }]
  }
}
```

### 26. POST `/api/admin/categories`

- 请求示例：`{"name":"赛事复盘","slug":"match-review","sort":9}`。
- slug 仅允许小写字母、数字及单词间连字符。

```json
{"code":0,"msg":"分类创建成功","data":{"id":9}}
```

### 27. PUT `/api/admin/categories/:id`

- 路径示例：`/api/admin/categories/9`；请求示例：`{"name":"比赛复盘","sort":10}`。

```json
{"code":0,"msg":"分类更新成功","data":{"affectedRows":1}}
```

### 28. DELETE `/api/admin/categories/:id`

- 路径示例：`/api/admin/categories/9`；分类下存在文章时返回 HTTP/code 409，不删除。

```json
{"code":0,"msg":"分类删除成功","data":{"affectedRows":1}}
```

```json
{"code":409,"msg":"该分类下仍有文章，不能删除","data":null}
```

## 八、后台用户 CRUD

### 29. GET `/api/admin/users`

- 参数示例：`?kw=player&page=1&size=10`；搜索用户名和邮箱。
- 响应只有安全字段，绝不包含 `lmj_password`、`lmj_salt` 或明文 `password`。

```json
{
  "code":0,
  "msg":"操作成功",
  "data":{
    "total":7,
    "page":1,
    "size":10,
    "list":[{
      "id":2,"username":"player01","email":"player01@lmj.local",
      "avatar":"images/akali.jpg","role":"user","createdAt":"2026-11-02 10:00:00","favoriteCount":2
    }]
  }
}
```

### 30. POST `/api/admin/users`

- 请求示例：

```json
{
  "username":"editor01",
  "password":"example123456",
  "email":"editor01@example.com",
  "avatar":"images/lux.jpg",
  "role":"user"
}
```

```json
{"code":0,"msg":"用户创建成功","data":{"id":9}}
```

### 31. PUT `/api/admin/users/:id`

- 路径示例：`/api/admin/users/9`；请求示例：`{"avatar":"images/thresh.jpg","role":"user"}`。
- 可选传入 `password` 重置密码；重置时生成新独立盐。省略密码则保留原哈希与盐。

```json
{"code":0,"msg":"用户更新成功","data":{"affectedRows":1}}
```

### 32. DELETE `/api/admin/users/:id`

- 路径示例：`/api/admin/users/9`；不能删除当前登录管理员自己，用户收藏级联删除。

```json
{"code":0,"msg":"用户删除成功","data":{"affectedRows":1}}
```

```json
{"code":400,"msg":"不能删除当前登录的管理员自己","data":null}
```

## 九、统一兜底

- 任意未知 `/api` 路径：HTTP 404，示例 `{"code":404,"msg":"接口不存在","data":null}`。
- JSON 解析失败、数据库异常及未捕获异常进入 Express 错误中间件；服务端 `console.error` 只记录路径、错误码和错误消息，不输出 `.env` 或密码。
- 非 API 静态资源由 `express.static` 从 `../frontend` 托管，不由后端生成页面内容。

## 2026-12-09：后台用户空头像默认值补充

- 修改时间：2026-12-09（Asia/Shanghai）。
- 影响接口：`POST /api/admin/users`、`PUT /api/admin/users/:id`。
- `avatar` 省略时，新增用户使用 `images/ahri.jpg`，编辑用户保留原头像；传入空字符串或纯空格时统一回退为 `images/ahri.jpg`，避免数据库非空约束导致误报。

空头像新增请求示例：

```json
{"username":"editor01","password":"example123456","email":"editor01@example.com","avatar":"","role":"user"}
```

成功响应示例：

```json
{"code":0,"msg":"用户创建成功","data":{"id":9}}
```

- 验证结果：最终 41 项接口冒烟测试全部通过，其中新增与编辑用户均实际提交 `avatar:""`，测试记录已清理。
