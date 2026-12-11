# 掌上英雄联盟 · 三级项目（1:1 复刻手机端网页）

<!--
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-09
  使用大模型：GLM-5.3-Flash
  功能名称：三级项目 README — 项目说明、运行方式与演示账号
-->

按 12 张掌上英雄联盟 App 真机截图 1:1 复刻的移动端全栈网站：发现、国服榜、电竞、消息、好友、搭子、商城、我的（动态 / 战绩 / 能力 / 时刻 / 资产），深色主题（背景 #0b0e11、青绿强调 #2ee6c8），自定义 iconfont 字体，全部图片本地化、禁用 CDN。

## 目录结构

```
lmj-lol-app/
├── frontend/            纯静态前端（17 个页面）
│   ├── index.html       发现页（banner 触摸滑动 + 粒子 canvas）
│   ├── rank.html        国服榜（符文排行 + 段位筛选）
│   ├── esports.html     电竞（赛程 / 功能导航 / 联盟小测 / 赛事热议 / 视频）
│   ├── message.html     消息（快捷入口 + 会话列表）
│   ├── friends.html     好友（排行榜横幅 + 订阅好友 + 好友列表）
│   ├── mate.html        搭子（组队选项 + 授权 + 提交入库）
│   ├── shop.html        商城（签到条 + 分类导航 + 主题筛选 + 商品）
│   ├── profile.html     我的-动态（头像区 + 五页签 + 动态流）
│   ├── stats.html       我的-战绩（近 30 天对局列表）
│   ├── ability.html     我的-能力（七维雷达 canvas + 英雄胜率环）
│   ├── moments.html     我的-时刻（空状态 + 批量操作）
│   ├── assets.html      我的-资产（余额 / 英雄收集进度 / 皮肤统计）
│   ├── detail.html      文章详情（URLSearchParams 传参）
│   ├── search.html      搜索（450ms 防抖）
│   ├── login.html       登录（图形验证码）
│   ├── register.html    注册
│   ├── admin.html       后台管理（鉴权 + 图表 + 三实体 CRUD）
│   ├── database.html    数据库连接检测页
│   ├── ai.html          AI 对话页
│   ├── css/  js/  fonts/  images/
├── backend/             Express 5 + mysql2 后端
│   ├── server.js        43 个 RESTful 接口（含自动建库建表）
│   ├── db.js            连接池 + 16 张表初始化与幂等种子
│   ├── seed-data.js     业务种子数据
│   ├── .env             数据库连接配置
│   └── start.bat        一键启动
├── database.sql         mysqldump 导出的完整数据库（含种子数据）
├── lmj_interface.md     接口文档
└── lmj_database.md      数据库设计文档
```

## 运行方式

1. 安装 MySQL 8.0 与 Node.js ≥ 24，在 `backend/.env` 填写本机数据库密码。
2. 双击 `backend/start.bat`（或 `cd backend && npm install && npm start`）。
   首次启动自动创建 `lmj_lol_app` 数据库、16 张表并插入种子数据；
   也可用 `database.sql` 手动导入：`mysql -uroot -p < database.sql`。
3. 浏览器打开 `http://127.0.0.1:8401/index.html`（后端同端口托管前端）。

## 在线演示

- Trae 部署（任何人可访问）：https://37p1ao0mmd11mj4q2c8.traesite.cn
- GitHub Pages：https://lmj666-dev.github.io/lmj-401/lmj-lol-app/frontend/index.html
- 首页直达：https://37p1ao0mmd11mj4q2c8.traesite.cn/index.html

线上是纯静态版本：后端不可达时，页面自动改用 `frontend/js/fallback-data.js` 的内置数据渲染，因此无需启动 MySQL 也能浏览全部页面；登录、后台管理与写操作需在本地启动 `backend` 后体验。

## 演示账号

| 账号 | 密码 | 权限 |
| --- | --- | --- |
| admin | 123456 | 管理员，登录后进入数据后台，可执行三实体 CRUD |
| lmj | 123456 | 普通用户，登录后进入 App 页面，昵称显示「梁铭巨」 |
| player01 | 123456 | 普通用户，保留用于多账号与 403 权限验证 |

登录和注册均需输入当前页面显示的图形验证码。演示密码只用于本地课程种子数据，并非数据库连接密码。

## 技术要点

- Express 5 + mysql2 连接池；统一响应 `{code, msg, data}`；自动建库建表 + `INSERT IGNORE` 幂等种子。
- PBKDF2-SHA256 加盐密码（120000 次迭代）、一次性 SVG 图形验证码（5 分钟）、Bearer token 会话（24 小时）。
- `/api/admin/*` 鉴权隔离：未登录 401、普通用户 403。
- 后台仪表盘：真实接口数据驱动的原生 Canvas 柱状图 / 折线图，三实体搜索（`kw` 参数）+ 分页 + 增删改。
- AI 对话由服务端调用模型并做关键词兜底；详情页 `URLSearchParams` 传参；搜索 450ms 防抖。
- 动画 ≥ 3 处且覆盖 canvas / transition / keyframes 三类；iconfont 15 字形在导航、榜单、后台等多处使用。
