# 掌上英雄联盟 · 峡谷情报全栈站

《高级网页设计 I》三级项目｜梁铭巨｜24002120401｜2026-12-09

项目类别：模仿「掌上英雄联盟」资讯产品的自选主题全栈网站。前台、后台、数据库检测、科技新闻与英雄图文共用同一套视觉系统，所有业务数据均由 MySQL 接口驱动。

## 技术栈

- 前端：原生 HTML5、CSS3、JavaScript，无框架、无 UI 库、无运行时 CDN。
- 后端：Node.js 24+、Express、CORS、RESTful API。
- 数据库：MySQL，mysql2 参数化查询；启动自动建库建表与幂等种子。
- 安全：PBKDF2-SHA256 加盐密码、一次性 SVG 图形验证码、Bearer token、401/403 权限隔离。
- 端口：`8401`（学号末三位 401）。

## 启动

1. 确认本机 MySQL 服务已启动。
2. 在 `backend/.env` 填写本机配置（该文件已被 Git 忽略）：

```text
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的本机密码
DB_NAME=lmj_fullstack
```

3. Windows 双击根目录 `start.bat`，或执行：

```bash
cd backend
npm install
npm run dev
```

4. 访问 `http://localhost:8401/`。健康检查为 `http://localhost:8401/api/health`。

## 演示账号

| 账号 | 密码 | 权限 |
| --- | --- | --- |
| admin | admin123 | 管理员，可进入后台执行三实体 CRUD |
| player01 | 123456 | 普通用户，用于收藏与 403 权限验证 |

登录和注册均需输入当前页面显示的图形验证码。演示密码只用于本地课程种子数据，并非数据库连接密码。

## 页面

- 内容前台：`index.html`、`list.html`、`detail.html?id=1`、`news.html`、`gallery.html`、`search.html`。
- 用户功能：`login.html`、`register.html`、`profile.html`、`ai.html`、`about.html`。
- 课程验收：`database.html` 使用真实 mysql2 连接，分别测试正确与错误密码；`news.html` 与 `gallery.html` 顶部显示当前接口地址。
- 后台：`admin.html`，文章、分类、用户三实体搜索、分页、新增、修改、删除，以及 Canvas 数据图表。

## 交付记录

- `AGENTS.md`：项目规则。
- `backend/database.sql`：可重复执行的完整建表与种子脚本。
- `backend/lmj_interface.md`：接口参数与 JSON 示例。
- `backend/lmj_database.md`：数据库执行顺序与 SQL 记录。
- `lmj_prompt.md`：提示词与执行结果追加记录。

英雄原画已下载至 `frontend/images/`，仅用于非商业课程设计展示；相关美术版权归原权利人所有。移动端使用的原创 15 图标字体及矢量源文件位于 `frontend/fonts/`，样式、脚本与字体均为本地资源。
