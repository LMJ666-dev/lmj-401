# lmj-lol-app 项目规则（AGENTS.md）

## 项目概览
- 三级项目：掌上英雄联盟 App 真机截图 1:1 复刻的手机端全栈网站。
- `frontend/` 纯静态（17 页），`backend/` Express 5 + mysql2，端口 8401，后端同端口托管前端。
- 视觉基调：背景 `#0b0e11`，卡片 `#151a1f`，强调色青绿 `--lmj-accent: #2ee6c8`，红角标 `#ff5148`，金色 `#d9b06c`；内容壳最大宽度 480px。

## 强制规则
- 新写的 CSS 类名、id、JS 变量统一 `lmj_` 前缀（仓库惯例也存在 `lmj-` 连字符风格，同文件内保持一致）。
- 每个新建 HTML 顶部注释：作者（梁铭巨）、学号 24002120401、建立时间、使用大模型、功能名称。
- 每个 JS 函数定义前加一行注释：`// 函数功能：xxx`。
- 每个 HTML 必须有返回入口：共用顶栏 logo 带 `id="lmj_homeLink"`，由 `js/common.js` 统一渲染。
- 禁止引用任何 CDN；图片放 `frontend/images/`，字体用 `frontend/fonts/lmj-icon.ttf`（15 字形 e600-e60e）。
- 1:1 复刻纪律：截图中的文字一律用 HTML+CSS 叠加实现，生成图内不嵌文字；改版式前先对照原始截图。

## 后端约定
- 统一响应 `{code, msg, data}`，`code=0` 成功；失败用 `lmj_fail` 带 HTTP 状态码。
- 建库建表与种子集中在 `db.js` + `seed-data.js`，种子用 `INSERT IGNORE` 保证幂等；改种子后需 `DROP DATABASE lmj_lol_app` 再重启服务。
- 密码只能经 `lmj_hashPassword`（PBKDF2-SHA256，120000 次）处理，任何响应不得包含 password/salt。
- 后台列表接口搜索参数统一 `kw`，分页参数 `page`/`size`（服务端 `lmj_page`/`lmj_size` 规范化）。
- 修改 `server.js` 路由后，用 `.trae` 外的临时脚本或 curl 回归：21 个 GET 冒烟 + 登录/CRUD 用例（见根 README 演示账号 admin/admin123、player01/123456）。

## 前端约定
- 共用层 `js/common.js`：`lmj_api`（自动附 Bearer）、`lmj_toast`、`lmj_renderTopbar/renderTabbar/renderRolebar/renderProfileTabs/renderProfileHead`、`lmj_bindImageFallback`。
- 页面 JS 拆分在 `js/<page>.js`，只在对应 HTML 引入；`data.js` 类依赖不存在，全部走接口。
- 图片引用必须先确认文件存在（历史教训：`champ-N.png`/`user-N.png` 与实际 `.jpg` 不一致导致批量破图）。
- CSS 顺序：`css/main.css`（主题变量/顶栏/tabbar/动画）→ `css/pages.css`（各页组件）。

## Git / 交付
- 提交信息使用 `feat:` / `fix:` / `docs:` 前缀，分批提交，不在一次提交里混入无关目录。
- 交付物清单：README.md、lmj_interface.md、lmj_database.md、database.sql（mysqldump 导出，UTF-8 无 BOM）。
- `.gitignore` 排除 `node_modules/`、`.env`、日志；真实数据库密码只留在本地 `backend/.env`，仓库只提交 `.env.example` 占位文件。
