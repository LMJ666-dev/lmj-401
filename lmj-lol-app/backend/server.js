/*
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-09
  更新时间：2026-12-11
  使用大模型：GLM-5.3-Flash
  功能名称：掌上英雄联盟 1:1 复刻网站后端服务与 REST API
*/

const lmj_path = require('node:path');
const lmj_crypto = require('node:crypto');
const lmj_express = require('express');
const lmj_cors = require('cors');
const lmj_dotenv = require('dotenv');
const {
  lmj_initDatabase,
  lmj_getPool,
  lmj_checkDatabase,
  lmj_testDatabase,
  lmj_getPublicDatabaseInfo,
  lmj_getDatabaseStatus
} = require('./db');

lmj_dotenv.config({ path: lmj_path.join(__dirname, '.env'), quiet: true });

const lmj_app = lmj_express();
const lmj_port = Number(process.env.PORT || 8401);
const lmj_sessionStore = new Map();
const lmj_captchaStore = new Map();
const lmj_sessionDuration = 24 * 60 * 60 * 1000;
const lmj_captchaDuration = 5 * 60 * 1000;
const lmj_hashIterations = 120000;
const lmj_articleFields = `
  a.id, a.lmj_title, a.lmj_category_id, a.lmj_summary, a.lmj_content,
  a.lmj_cover, a.lmj_author, a.lmj_views, a.lmj_likes, a.lmj_is_top,
  a.lmj_status, a.lmj_created_at, c.lmj_name AS lmj_category_name
`;
const lmj_aiKeywords = [
  '版本', '装备', '打野', '辅助', '中路', '上路', '下路', '兵线', '视野', '回城',
  '团战', '反野', '出装', '阿狸', '亚索', '金克丝', '伊泽瑞尔', '李青', '锤石',
  '卡莎', '瑟提', '拉克丝', '风墙', '进化', '资源', '开局', '换血', 'gank'
];

lmj_app.use(lmj_cors());
lmj_app.use(lmj_express.json({ limit: '1mb' }));

// 函数功能：按统一 JSON 结构返回接口结果
function lmj_send(lmj_res, lmj_code, lmj_msg, lmj_data, lmj_httpStatus = 200) {
  return lmj_res.status(lmj_httpStatus).json({ code: lmj_code, msg: lmj_msg, data: lmj_data });
}

// 函数功能：返回 code 为 0 的成功响应
function lmj_ok(lmj_res, lmj_data = null, lmj_msg = '操作成功') {
  return lmj_send(lmj_res, 0, lmj_msg, lmj_data, 200);
}

// 函数功能：返回带对应 HTTP 状态码的失败响应
function lmj_fail(lmj_res, lmj_code, lmj_msg, lmj_httpStatus = 400) {
  return lmj_send(lmj_res, lmj_code, lmj_msg, null, lmj_httpStatus);
}

// 函数功能：将输入转为去除首尾空格的字符串并限制最大长度
function lmj_text(lmj_value, lmj_maxLength = 500) {
  if (lmj_value === undefined || lmj_value === null) {
    return '';
  }
  return String(lmj_value).trim().slice(0, lmj_maxLength);
}

// 函数功能：解析严格正整数，非法输入返回 null
function lmj_parseId(lmj_value) {
  const lmj_number = Number(lmj_value);
  if (!Number.isInteger(lmj_number) || lmj_number <= 0) {
    return null;
  }
  return lmj_number;
}

// 函数功能：规范化分页页码，最小为第一页
function lmj_page(lmj_value) {
  const lmj_number = Number.parseInt(lmj_value, 10);
  return Number.isFinite(lmj_number) && lmj_number > 0 ? lmj_number : 1;
}

// 函数功能：规范化每页数量，避免无界查询
function lmj_size(lmj_value, lmj_defaultSize = 6) {
  const lmj_number = Number.parseInt(lmj_value, 10);
  if (!Number.isFinite(lmj_number) || lmj_number <= 0) {
    return lmj_defaultSize;
  }
  return Math.min(lmj_number, 50);
}

// 函数功能：将数据库用户行转换为永不包含密码和盐的公开字段
function lmj_mapUser(lmj_row) {
  return {
    id: Number(lmj_row.id),
    username: lmj_row.lmj_username,
    email: lmj_row.lmj_email,
    avatar: lmj_row.lmj_avatar,
    role: lmj_row.lmj_role
  };
}

// 函数功能：将数据库文章行转换为公开文章字段，可按需包含正文
function lmj_mapArticle(lmj_row, lmj_includeContent = false) {
  const lmj_article = {
    id: Number(lmj_row.id),
    title: lmj_row.lmj_title,
    categoryId: Number(lmj_row.lmj_category_id),
    categoryName: lmj_row.lmj_category_name,
    summary: lmj_row.lmj_summary,
    cover: lmj_row.lmj_cover,
    author: lmj_row.lmj_author,
    views: Number(lmj_row.lmj_views),
    likes: Number(lmj_row.lmj_likes),
    isTop: Boolean(lmj_row.lmj_is_top),
    status: lmj_row.lmj_status,
    createdAt: lmj_row.lmj_created_at
  };
  if (lmj_includeContent) {
    lmj_article.content = lmj_row.lmj_content;
  }
  return lmj_article;
}

// 函数功能：转换收藏列表文章并附加收藏时间
function lmj_mapFavoriteArticle(lmj_row) {
  return {
    ...lmj_mapArticle(lmj_row),
    favoritedAt: lmj_row.lmj_favorited_at
  };
}

// 函数功能：转换新闻公开字段
function lmj_mapNews(lmj_row) {
  return {
    id: Number(lmj_row.id),
    title: lmj_row.lmj_title,
    summary: lmj_row.lmj_summary,
    content: lmj_row.lmj_content,
    source: lmj_row.lmj_source,
    publishTime: lmj_row.lmj_publish_time,
    coverImg: lmj_row.lmj_cover_img
  };
}

// 函数功能：转换图文鉴赏公开字段
function lmj_mapGallery(lmj_row) {
  return {
    id: Number(lmj_row.id),
    title: lmj_row.lmj_title,
    description: lmj_row.lmj_description,
    imgUrl: lmj_row.lmj_img_url,
    category: lmj_row.lmj_category,
    createTime: lmj_row.lmj_create_time
  };
}

// 函数功能：转换分类公开字段
function lmj_mapCategory(lmj_row) {
  return {
    id: Number(lmj_row.id),
    name: lmj_row.lmj_name,
    slug: lmj_row.lmj_slug,
    sort: Number(lmj_row.lmj_sort)
  };
}

// 函数功能：使用 PBKDF2-SHA256 和指定盐计算 120000 次密码哈希
function lmj_hashPassword(lmj_password, lmj_salt) {
  return lmj_crypto.pbkdf2Sync(
    lmj_password,
    lmj_salt,
    lmj_hashIterations,
    32,
    'sha256'
  ).toString('hex');
}

// 函数功能：以常量时间比较输入密码哈希与数据库哈希
function lmj_passwordMatches(lmj_password, lmj_row) {
  const lmj_actualSalt = lmj_row ? lmj_row.lmj_salt : '00000000000000000000000000000000';
  const lmj_actualHash = lmj_row ? lmj_row.lmj_password : '0'.repeat(64);
  const lmj_inputBuffer = Buffer.from(lmj_hashPassword(lmj_password, lmj_actualSalt), 'hex');
  const lmj_savedBuffer = Buffer.from(lmj_actualHash, 'hex');
  return lmj_inputBuffer.length === lmj_savedBuffer.length
    && lmj_crypto.timingSafeEqual(lmj_inputBuffer, lmj_savedBuffer);
}

// 函数功能：校验注册或后台用户使用的用户名、密码和邮箱格式
function lmj_validateAccount(lmj_username, lmj_password, lmj_email, lmj_passwordRequired = true) {
  if (!/^[A-Za-z0-9_]{3,30}$/.test(lmj_username)) {
    return '用户名须为 3-30 位字母、数字或下划线';
  }
  if (lmj_passwordRequired && (lmj_password.length < 6 || lmj_password.length > 64)) {
    return '密码长度须为 6-64 位';
  }
  if (!lmj_passwordRequired && lmj_password && (lmj_password.length < 6 || lmj_password.length > 64)) {
    return '新密码长度须为 6-64 位';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lmj_email) || lmj_email.length > 120) {
    return '请输入有效且不超过 120 字符的邮箱';
  }
  return null;
}

// 函数功能：创建具有 24 小时有效期的随机会话令牌
function lmj_createSession(lmj_userId) {
  const lmj_token = lmj_crypto.randomBytes(32).toString('hex');
  lmj_sessionStore.set(lmj_token, {
    userId: Number(lmj_userId),
    expiresAt: Date.now() + lmj_sessionDuration
  });
  return lmj_token;
}

// 函数功能：从 Authorization 请求头提取 Bearer 令牌
function lmj_extractToken(lmj_req) {
  const lmj_authorization = lmj_req.get('authorization') || '';
  const lmj_match = lmj_authorization.match(/^Bearer\s+([A-Za-z0-9]+)$/i);
  return lmj_match ? lmj_match[1] : null;
}

// 函数功能：验证会话有效期并查询最新用户信息
async function lmj_findSessionUser(lmj_token) {
  if (!lmj_token) {
    return null;
  }
  const lmj_session = lmj_sessionStore.get(lmj_token);
  if (!lmj_session) {
    return null;
  }
  if (lmj_session.expiresAt <= Date.now()) {
    lmj_sessionStore.delete(lmj_token);
    return null;
  }
  const lmj_result = await lmj_getPool().execute(
    'SELECT id,lmj_username,lmj_email,lmj_avatar,lmj_role FROM lmj_users WHERE id = ?',
    [lmj_session.userId]
  );
  return lmj_result[0][0] || null;
}

// 函数功能：为受保护接口执行 Bearer 会话鉴权，未登录统一返回 401
async function lmj_authenticate(lmj_req, lmj_res, lmj_next) {
  const lmj_token = lmj_extractToken(lmj_req);
  if (!lmj_token) {
    return lmj_fail(lmj_res, 401, '请先登录后再执行此操作', 401);
  }
  const lmj_user = await lmj_findSessionUser(lmj_token);
  if (!lmj_user) {
    return lmj_fail(lmj_res, 401, '登录状态无效或已过期', 401);
  }
  lmj_req.lmj_user = lmj_mapUser(lmj_user);
  lmj_req.lmj_token = lmj_token;
  return lmj_next();
}

// 函数功能：在已登录基础上校验管理员角色，普通用户返回 403
function lmj_requireAdmin(lmj_req, lmj_res, lmj_next) {
  if (lmj_req.lmj_user.role !== 'admin') {
    return lmj_fail(lmj_res, 403, '仅管理员可访问后台接口', 403);
  }
  return lmj_next();
}

// 函数功能：清理内存中已经过期的图形验证码
function lmj_cleanupCaptchas() {
  const lmj_now = Date.now();
  for (const [lmj_id, lmj_captcha] of lmj_captchaStore.entries()) {
    if (lmj_captcha.expiresAt <= lmj_now) {
      lmj_captchaStore.delete(lmj_id);
    }
  }
}

// 函数功能：生成四字符、含干扰线且五分钟有效的 SVG 图形验证码
function lmj_makeCaptcha() {
  lmj_cleanupCaptchas();
  const lmj_characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const lmj_colors = ['#22d3ee', '#a78bfa', '#fb7185', '#facc15'];
  let lmj_code = '';
  for (let lmj_index = 0; lmj_index < 4; lmj_index += 1) {
    lmj_code += lmj_characters[lmj_crypto.randomInt(lmj_characters.length)];
  }
  const lmj_id = lmj_crypto.randomBytes(16).toString('hex');
  lmj_captchaStore.set(lmj_id, {
    code: lmj_code,
    expiresAt: Date.now() + lmj_captchaDuration
  });
  const lmj_svgParts = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="44" viewBox="0 0 132 44">',
    '<rect width="132" height="44" rx="8" fill="#111827"/>'
  ];
  for (let lmj_index = 0; lmj_index < 4; lmj_index += 1) {
    const lmj_x1 = lmj_crypto.randomInt(0, 30);
    const lmj_y1 = lmj_crypto.randomInt(4, 40);
    const lmj_x2 = lmj_crypto.randomInt(90, 132);
    const lmj_y2 = lmj_crypto.randomInt(4, 40);
    lmj_svgParts.push(`<path d="M${lmj_x1} ${lmj_y1} L${lmj_x2} ${lmj_y2}" stroke="${lmj_colors[lmj_index]}" stroke-width="1" opacity=".55"/>`);
  }
  for (let lmj_index = 0; lmj_index < lmj_code.length; lmj_index += 1) {
    const lmj_x = 22 + lmj_index * 27;
    const lmj_y = lmj_crypto.randomInt(28, 34);
    const lmj_angle = lmj_crypto.randomInt(-16, 17);
    lmj_svgParts.push(`<text x="${lmj_x}" y="${lmj_y}" transform="rotate(${lmj_angle} ${lmj_x} ${lmj_y})" fill="${lmj_colors[lmj_index]}" font-family="monospace" font-size="25" font-weight="700">${lmj_code[lmj_index]}</text>`);
  }
  lmj_svgParts.push('</svg>');
  return { id: lmj_id, svg: lmj_svgParts.join('') };
}

// 函数功能：一次性校验验证码并立即删除记录，不区分大小写
function lmj_verifyCaptcha(lmj_id, lmj_inputCode) {
  lmj_cleanupCaptchas();
  if (!lmj_id || !lmj_inputCode) {
    return { valid: false, message: '请填写验证码编号和验证码' };
  }
  const lmj_captcha = lmj_captchaStore.get(lmj_id);
  if (lmj_captcha) {
    lmj_captchaStore.delete(lmj_id);
  }
  if (!lmj_captcha || lmj_captcha.expiresAt <= Date.now()) {
    return { valid: false, message: '验证码已过期，请刷新后重试' };
  }
  if (lmj_captcha.code !== String(lmj_inputCode).trim().toUpperCase()) {
    return { valid: false, message: '验证码错误，请使用新验证码重试' };
  }
  return { valid: true, message: '验证码校验通过' };
}

// 函数功能：规范化置顶参数，只接受明确的布尔值或 0、1
function lmj_booleanValue(lmj_value) {
  if (lmj_value === true || lmj_value === 1 || lmj_value === '1' || lmj_value === 'true') {
    return 1;
  }
  if (lmj_value === false || lmj_value === 0 || lmj_value === '0' || lmj_value === 'false') {
    return 0;
  }
  return null;
}

// 函数功能：校验并整理文章新增和编辑字段，支持基于原数据局部更新
function lmj_articleInput(lmj_body, lmj_existing = null) {
  const lmj_title = lmj_text(lmj_body.title ?? lmj_existing?.lmj_title, 161);
  const lmj_categoryId = Number(lmj_body.categoryId ?? lmj_existing?.lmj_category_id);
  const lmj_summary = lmj_text(lmj_body.summary ?? lmj_existing?.lmj_summary, 501);
  const lmj_content = lmj_text(lmj_body.content ?? lmj_existing?.lmj_content, 100001);
  const lmj_cover = lmj_text(lmj_body.cover ?? lmj_existing?.lmj_cover ?? 'images/ahri.jpg', 256);
  const lmj_author = lmj_text(lmj_body.author ?? lmj_existing?.lmj_author ?? '梁铭巨', 61);
  const lmj_views = Number(lmj_body.views ?? lmj_existing?.lmj_views ?? 0);
  const lmj_likes = Number(lmj_body.likes ?? lmj_existing?.lmj_likes ?? 0);
  const lmj_rawTop = lmj_body.isTop ?? lmj_existing?.lmj_is_top ?? 0;
  const lmj_isTop = lmj_booleanValue(lmj_rawTop);
  const lmj_status = lmj_text(lmj_body.status ?? lmj_existing?.lmj_status ?? 'published', 20);
  if (!lmj_title || lmj_title.length > 160) {
    return { error: '文章标题不能为空且不能超过 160 字符' };
  }
  if (!Number.isInteger(lmj_categoryId) || lmj_categoryId <= 0) {
    return { error: '请选择有效文章分类' };
  }
  if (!lmj_summary || lmj_summary.length > 500) {
    return { error: '文章摘要不能为空且不能超过 500 字符' };
  }
  if (!lmj_content || lmj_content.length > 100000) {
    return { error: '文章正文不能为空且不能超过 100000 字符' };
  }
  if (!lmj_cover || lmj_cover.length > 255 || !lmj_author || lmj_author.length > 60) {
    return { error: '封面或作者字段长度不合法' };
  }
  if (!Number.isInteger(lmj_views) || lmj_views < 0 || !Number.isInteger(lmj_likes) || lmj_likes < 0) {
    return { error: '浏览量和点赞量必须是非负整数' };
  }
  if (lmj_isTop === null || !['published', 'draft'].includes(lmj_status)) {
    return { error: '置顶值或文章状态不合法' };
  }
  return {
    value: {
      title: lmj_title,
      categoryId: lmj_categoryId,
      summary: lmj_summary,
      content: lmj_content,
      cover: lmj_cover,
      author: lmj_author,
      views: lmj_views,
      likes: lmj_likes,
      isTop: lmj_isTop,
      status: lmj_status
    }
  };
}

// 函数功能：校验并整理分类新增与编辑字段
function lmj_categoryInput(lmj_body, lmj_existing = null) {
  const lmj_name = lmj_text(lmj_body.name ?? lmj_existing?.lmj_name, 51);
  const lmj_slug = lmj_text(lmj_body.slug ?? lmj_existing?.lmj_slug, 61).toLowerCase();
  const lmj_sort = Number(lmj_body.sort ?? lmj_existing?.lmj_sort ?? 0);
  if (!lmj_name || lmj_name.length > 50) {
    return { error: '分类名称不能为空且不能超过 50 字符' };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lmj_slug) || lmj_slug.length > 60) {
    return { error: '分类标识须为小写字母、数字和单个连字符组合' };
  }
  if (!Number.isInteger(lmj_sort) || lmj_sort < 0 || lmj_sort > 9999) {
    return { error: '分类排序须为 0-9999 的整数' };
  }
  return { value: { name: lmj_name, slug: lmj_slug, sort: lmj_sort } };
}

// 函数功能：校验并整理后台用户字段，密码仅由调用方单独哈希处理
function lmj_userInput(lmj_body, lmj_existing = null) {
  const lmj_username = lmj_text(lmj_body.username ?? lmj_existing?.lmj_username, 31);
  const lmj_password = lmj_body.password === undefined ? '' : String(lmj_body.password);
  const lmj_email = lmj_text(lmj_body.email ?? lmj_existing?.lmj_email, 121);
  const lmj_avatar = lmj_text(lmj_body.avatar ?? lmj_existing?.lmj_avatar, 256) || 'images/ahri.jpg';
  const lmj_role = lmj_text(lmj_body.role ?? lmj_existing?.lmj_role ?? 'user', 10);
  const lmj_accountError = lmj_validateAccount(lmj_username, lmj_password, lmj_email, !lmj_existing);
  if (lmj_accountError) {
    return { error: lmj_accountError };
  }
  if (!lmj_avatar || lmj_avatar.length > 255 || !['admin', 'user'].includes(lmj_role)) {
    return { error: '头像路径或用户角色不合法' };
  }
  return {
    value: {
      username: lmj_username,
      password: lmj_password,
      email: lmj_email,
      avatar: lmj_avatar,
      role: lmj_role
    }
  };
}

// 函数功能：确认指定分类真实存在，供文章写入前校验外键
async function lmj_categoryExists(lmj_categoryId) {
  const lmj_result = await lmj_getPool().execute(
    'SELECT id FROM lmj_categories WHERE id = ?',
    [lmj_categoryId]
  );
  return Boolean(lmj_result[0][0]);
}

// 函数功能：提取提问关键词并通过参数化 LIKE 检索本地文章参考资料
async function lmj_findAIReferences(lmj_message) {
  const lmj_lowerMessage = lmj_message.toLowerCase();
  const lmj_keywords = lmj_aiKeywords.filter(lmj_keywordFilter);
  // 函数功能：判断当前提问是否包含指定攻略关键词
  function lmj_keywordFilter(lmj_keyword) {
    return lmj_lowerMessage.includes(lmj_keyword.toLowerCase());
  }
  let lmj_sql = `SELECT id,lmj_title,lmj_summary,lmj_content FROM lmj_articles WHERE lmj_status = 'published'`;
  const lmj_params = [];
  if (lmj_keywords.length > 0) {
    const lmj_conditions = [];
    for (const lmj_keyword of lmj_keywords.slice(0, 5)) {
      lmj_conditions.push('(lmj_title LIKE ? OR lmj_summary LIKE ? OR lmj_content LIKE ?)');
      const lmj_pattern = `%${lmj_keyword}%`;
      lmj_params.push(lmj_pattern, lmj_pattern, lmj_pattern);
    }
    lmj_sql += ` AND (${lmj_conditions.join(' OR ')})`;
  }
  lmj_sql += ' ORDER BY lmj_is_top DESC,lmj_views DESC,lmj_created_at DESC LIMIT 3';
  const lmj_result = await lmj_getPool().execute(lmj_sql, lmj_params);
  return lmj_result[0];
}

// 函数功能：将 AI 检索文章转换为约定的精简建议字段
function lmj_mapAISuggestion(lmj_row) {
  return {
    id: Number(lmj_row.id),
    title: lmj_row.lmj_title,
    summary: lmj_row.lmj_summary
  };
}

// 函数功能：将检索文章转换为大模型提示词中的上下文片段
function lmj_mapAIContext(lmj_row) {
  return `文章《${lmj_row.lmj_title}》：${lmj_row.lmj_content.slice(0, 600)}`;
}

// 函数功能：根据真实检索文章生成具有实质建议的本地回答
function lmj_buildLocalReply(lmj_message, lmj_references) {
  if (lmj_references.length === 0) {
    return '本地知识库暂时没有匹配到该问题。你可以具体询问打野开局、辅助视野、版本装备或某位英雄的打法；我会从已发布文章中检索并给出对应建议。';
  }
  const lmj_first = lmj_references[0];
  const lmj_excerpt = lmj_first.lmj_content.replace(/\n/g, ' ').slice(0, 230);
  const lmj_otherTitles = lmj_references.slice(1).map(lmj_referenceTitle).join('、');
  // 函数功能：将延伸阅读行格式化为带书名号的标题
  function lmj_referenceTitle(lmj_row) {
    return `《${lmj_row.lmj_title}》`;
  }
  const lmj_extension = lmj_otherTitles ? `还可以延伸阅读${lmj_otherTitles}。` : '';
  return `本地知识库根据“${lmj_message.slice(0, 40)}”检索到《${lmj_first.lmj_title}》。核心建议是：${lmj_first.lmj_summary}${lmj_excerpt}${lmj_extension}`;
}

// 函数功能：健康检查始终可访问，并返回实时数据库连接状态与版本
async function lmj_handleHealth(lmj_req, lmj_res) {
  const lmj_database = await lmj_checkDatabase();
  return lmj_ok(lmj_res, {
    status: 'running',
    database: 'MySQL',
    connected: lmj_database.connected,
    databaseVersion: lmj_database.databaseVersion,
    port: lmj_port,
    time: new Date().toISOString()
  });
}

// 函数功能：使用请求账号执行真实数据库测试，失败时返回非零 code 且不泄露凭据
async function lmj_handleDbTest(lmj_req, lmj_res) {
  const lmj_username = lmj_text(lmj_req.body?.username, 100) || 'root';
  const lmj_password = lmj_req.body?.password === undefined ? '' : String(lmj_req.body.password);
  try {
    const lmj_result = await lmj_testDatabase(lmj_username, lmj_password);
    return lmj_ok(lmj_res, lmj_result, '数据库连接成功');
  } catch (lmj_error) {
    console.error('[数据库连接测试失败]', lmj_error.code || 'UNKNOWN', lmj_error.message);
    const lmj_message = lmj_error.code === 'ER_ACCESS_DENIED_ERROR'
      ? '数据库连接失败：用户名或密码错误'
      : `数据库连接失败：${lmj_error.message}`;
    return lmj_send(lmj_res, 1, lmj_message, null, 200);
  }
}

// 函数功能：按发布时间倒序返回全部新闻
async function lmj_handleNews(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    'SELECT * FROM lmj_news ORDER BY lmj_publish_time DESC,id DESC'
  );
  return lmj_ok(lmj_res, lmj_result[0].map(lmj_mapNews));
}

// 函数功能：按创建时间倒序返回全部英雄原画鉴赏
async function lmj_handleGallery(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    'SELECT * FROM lmj_gallery ORDER BY lmj_create_time DESC,id DESC'
  );
  return lmj_ok(lmj_res, lmj_result[0].map(lmj_mapGallery));
}

// 函数功能：按排序值返回全部分类
async function lmj_handleCategories(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    'SELECT * FROM lmj_categories ORDER BY lmj_sort ASC,id ASC'
  );
  return lmj_ok(lmj_res, lmj_result[0].map(lmj_mapCategory));
}

// 函数功能：汇总公开文章、浏览量、分类和用户数量
async function lmj_handleSiteOverview(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    `SELECT
      (SELECT COUNT(*) FROM lmj_articles WHERE lmj_status = 'published') AS articles,
      (SELECT COALESCE(SUM(lmj_views),0) FROM lmj_articles WHERE lmj_status = 'published') AS views,
      (SELECT COUNT(*) FROM lmj_categories) AS categories,
      (SELECT COUNT(*) FROM lmj_users) AS users`
  );
  const lmj_row = lmj_result[0][0];
  return lmj_ok(lmj_res, {
    articles: Number(lmj_row.articles),
    views: Number(lmj_row.views),
    categories: Number(lmj_row.categories),
    users: Number(lmj_row.users)
  });
}

// 函数功能：公开文章分页，支持分类筛选与严格白名单排序
async function lmj_handleArticleList(lmj_req, lmj_res) {
  const lmj_pageNumber = lmj_page(lmj_req.query.page);
  const lmj_pageSize = lmj_size(lmj_req.query.size, 6);
  const lmj_categoryId = Number(lmj_req.query.categoryId || 0);
  if (!Number.isInteger(lmj_categoryId) || lmj_categoryId < 0) {
    return lmj_fail(lmj_res, 400, '分类编号必须是非负整数', 400);
  }
  const lmj_sort = lmj_text(lmj_req.query.sort || 'new', 10);
  const lmj_sortMap = {
    new: 'a.lmj_is_top DESC,a.lmj_created_at DESC,a.id DESC',
    hot: 'a.lmj_views DESC,a.lmj_is_top DESC,a.lmj_created_at DESC',
    like: 'a.lmj_likes DESC,a.lmj_is_top DESC,a.lmj_created_at DESC'
  };
  if (!Object.hasOwn(lmj_sortMap, lmj_sort)) {
    return lmj_fail(lmj_res, 400, '排序方式仅支持 new、hot、like', 400);
  }
  const lmj_conditions = ["a.lmj_status = 'published'"];
  const lmj_params = [];
  if (lmj_categoryId > 0) {
    lmj_conditions.push('a.lmj_category_id = ?');
    lmj_params.push(lmj_categoryId);
  }
  const lmj_where = lmj_conditions.join(' AND ');
  const lmj_countResult = await lmj_getPool().execute(
    `SELECT COUNT(*) AS total FROM lmj_articles a WHERE ${lmj_where}`,
    lmj_params
  );
  const lmj_listResult = await lmj_getPool().execute(
    `SELECT ${lmj_articleFields} FROM lmj_articles a
      JOIN lmj_categories c ON c.id = a.lmj_category_id
      WHERE ${lmj_where} ORDER BY ${lmj_sortMap[lmj_sort]} LIMIT ? OFFSET ?`,
    [...lmj_params, lmj_pageSize, (lmj_pageNumber - 1) * lmj_pageSize]
  );
  return lmj_ok(lmj_res, {
    total: Number(lmj_countResult[0][0].total),
    page: lmj_pageNumber,
    size: lmj_pageSize,
    list: lmj_listResult[0].map(lmj_mapArticleListItem)
  });
}

// 函数功能：将文章列表行转换为不含正文的公开结构
function lmj_mapArticleListItem(lmj_row) {
  return lmj_mapArticle(lmj_row, false);
}

// 函数功能：按标题、摘要、正文或作者进行参数化全文关键词检索并分页
async function lmj_handleArticleSearch(lmj_req, lmj_res) {
  const lmj_keyword = lmj_text(lmj_req.query.kw, 80);
  const lmj_pageNumber = lmj_page(lmj_req.query.page);
  const lmj_pageSize = lmj_size(lmj_req.query.size, 6);
  const lmj_conditions = ["a.lmj_status = 'published'"];
  const lmj_params = [];
  if (lmj_keyword) {
    lmj_conditions.push('(a.lmj_title LIKE ? OR a.lmj_summary LIKE ? OR a.lmj_content LIKE ? OR a.lmj_author LIKE ?)');
    const lmj_pattern = `%${lmj_keyword}%`;
    lmj_params.push(lmj_pattern, lmj_pattern, lmj_pattern, lmj_pattern);
  }
  const lmj_where = lmj_conditions.join(' AND ');
  const lmj_countResult = await lmj_getPool().execute(
    `SELECT COUNT(*) AS total FROM lmj_articles a WHERE ${lmj_where}`,
    lmj_params
  );
  const lmj_listResult = await lmj_getPool().execute(
    `SELECT ${lmj_articleFields} FROM lmj_articles a
      JOIN lmj_categories c ON c.id = a.lmj_category_id
      WHERE ${lmj_where}
      ORDER BY a.lmj_is_top DESC,a.lmj_created_at DESC,a.id DESC LIMIT ? OFFSET ?`,
    [...lmj_params, lmj_pageSize, (lmj_pageNumber - 1) * lmj_pageSize]
  );
  return lmj_ok(lmj_res, {
    total: Number(lmj_countResult[0][0].total),
    page: lmj_pageNumber,
    size: lmj_pageSize,
    list: lmj_listResult[0].map(lmj_mapArticleListItem)
  });
}

// 函数功能：读取公开文章详情、真实增加一次浏览量并计算当前用户收藏状态
async function lmj_handleArticleDetail(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.query.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '请提供有效文章编号', 400);
  }
  const lmj_result = await lmj_getPool().execute(
    `SELECT ${lmj_articleFields} FROM lmj_articles a
      JOIN lmj_categories c ON c.id = a.lmj_category_id
      WHERE a.id = ? AND a.lmj_status = 'published'`,
    [lmj_id]
  );
  const lmj_row = lmj_result[0][0];
  if (!lmj_row) {
    return lmj_fail(lmj_res, 404, '文章不存在或尚未发布', 404);
  }
  await lmj_getPool().execute(
    'UPDATE lmj_articles SET lmj_views = lmj_views + 1 WHERE id = ?',
    [lmj_id]
  );
  const lmj_article = lmj_mapArticle(lmj_row, true);
  lmj_article.views += 1;
  const lmj_user = await lmj_findSessionUser(lmj_extractToken(lmj_req));
  let lmj_favorited = false;
  if (lmj_user) {
    const lmj_favoriteResult = await lmj_getPool().execute(
      'SELECT id FROM lmj_favorites WHERE lmj_user_id = ? AND lmj_article_id = ?',
      [lmj_user.id, lmj_id]
    );
    lmj_favorited = Boolean(lmj_favoriteResult[0][0]);
  }
  lmj_article.favorited = lmj_favorited;
  return lmj_ok(lmj_res, lmj_article);
}

// 函数功能：优先返回同分类推荐，数量不足时用其他分类高热度文章补足
async function lmj_handleArticleRecommend(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.query.id);
  const lmj_limit = Math.min(lmj_page(lmj_req.query.limit || 3), 10);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '请提供有效文章编号', 400);
  }
  const lmj_currentResult = await lmj_getPool().execute(
    "SELECT lmj_category_id FROM lmj_articles WHERE id = ? AND lmj_status = 'published'",
    [lmj_id]
  );
  if (!lmj_currentResult[0][0]) {
    return lmj_fail(lmj_res, 404, '文章不存在或尚未发布', 404);
  }
  const lmj_result = await lmj_getPool().execute(
    `SELECT ${lmj_articleFields} FROM lmj_articles a
      JOIN lmj_categories c ON c.id = a.lmj_category_id
      WHERE a.id <> ? AND a.lmj_status = 'published'
      ORDER BY (a.lmj_category_id = ?) DESC,a.lmj_is_top DESC,a.lmj_views DESC,a.lmj_likes DESC LIMIT ?`,
    [lmj_id, lmj_currentResult[0][0].lmj_category_id, lmj_limit]
  );
  return lmj_ok(lmj_res, lmj_result[0].map(lmj_mapArticleListItem));
}

// 函数功能：为已发布文章真实增加一次点赞并返回最新点赞数
async function lmj_handleArticleLike(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '文章编号不合法', 400);
  }
  const lmj_updateResult = await lmj_getPool().execute(
    "UPDATE lmj_articles SET lmj_likes = lmj_likes + 1 WHERE id = ? AND lmj_status = 'published'",
    [lmj_id]
  );
  if (lmj_updateResult[0].affectedRows === 0) {
    return lmj_fail(lmj_res, 404, '文章不存在或尚未发布', 404);
  }
  const lmj_result = await lmj_getPool().execute(
    'SELECT lmj_likes FROM lmj_articles WHERE id = ?',
    [lmj_id]
  );
  return lmj_ok(lmj_res, { likes: Number(lmj_result[0][0].lmj_likes) }, '点赞成功');
}

// 函数功能：返回一次性四字符 SVG 图形验证码
function lmj_handleCaptcha(lmj_req, lmj_res) {
  return lmj_ok(lmj_res, lmj_makeCaptcha());
}

// 函数功能：校验注册资料、验证码和唯一性，创建加盐哈希用户并自动登录
async function lmj_handleRegister(lmj_req, lmj_res) {
  const lmj_username = lmj_text(lmj_req.body?.username, 31);
  const lmj_password = String(lmj_req.body?.password || '');
  const lmj_email = lmj_text(lmj_req.body?.email, 121);
  const lmj_accountError = lmj_validateAccount(lmj_username, lmj_password, lmj_email, true);
  if (lmj_accountError) {
    return lmj_fail(lmj_res, 400, lmj_accountError, 400);
  }
  const lmj_captchaResult = lmj_verifyCaptcha(lmj_req.body?.captchaId, lmj_req.body?.captchaCode);
  if (!lmj_captchaResult.valid) {
    return lmj_fail(lmj_res, 400, lmj_captchaResult.message, 400);
  }
  const lmj_duplicateResult = await lmj_getPool().execute(
    'SELECT id FROM lmj_users WHERE lmj_username = ? OR lmj_email = ?',
    [lmj_username, lmj_email]
  );
  if (lmj_duplicateResult[0].length > 0) {
    return lmj_fail(lmj_res, 409, '用户名或邮箱已被注册', 409);
  }
  const lmj_salt = lmj_crypto.randomBytes(16).toString('hex');
  const lmj_passwordHash = lmj_hashPassword(lmj_password, lmj_salt);
  const lmj_insertResult = await lmj_getPool().execute(
    `INSERT INTO lmj_users
      (lmj_username,lmj_password,lmj_salt,lmj_email,lmj_avatar,lmj_role)
      VALUES (?,?,?,?,?,'user')`,
    [lmj_username, lmj_passwordHash, lmj_salt, lmj_email, 'images/ahri.jpg']
  );
  const lmj_userResult = await lmj_getPool().execute(
    'SELECT id,lmj_username,lmj_email,lmj_avatar,lmj_role FROM lmj_users WHERE id = ?',
    [lmj_insertResult[0].insertId]
  );
  const lmj_user = lmj_mapUser(lmj_userResult[0][0]);
  const lmj_token = lmj_createSession(lmj_user.id);
  return lmj_ok(lmj_res, { token: lmj_token, user: lmj_user }, '注册成功');
}

// 函数功能：校验一次性验证码和加盐密码，登录成功创建 Bearer 会话
async function lmj_handleLogin(lmj_req, lmj_res) {
  const lmj_username = lmj_text(lmj_req.body?.username, 31);
  const lmj_password = String(lmj_req.body?.password || '');
  if (!lmj_username || !lmj_password) {
    return lmj_fail(lmj_res, 400, '请输入用户名和密码', 400);
  }
  const lmj_captchaResult = lmj_verifyCaptcha(lmj_req.body?.captchaId, lmj_req.body?.captchaCode);
  if (!lmj_captchaResult.valid) {
    return lmj_fail(lmj_res, 400, lmj_captchaResult.message, 400);
  }
  const lmj_result = await lmj_getPool().execute(
    'SELECT * FROM lmj_users WHERE lmj_username = ?',
    [lmj_username]
  );
  const lmj_row = lmj_result[0][0];
  if (!lmj_passwordMatches(lmj_password, lmj_row)) {
    return lmj_fail(lmj_res, 401, '用户名或密码错误', 401);
  }
  const lmj_user = lmj_mapUser(lmj_row);
  const lmj_token = lmj_createSession(lmj_user.id);
  return lmj_ok(lmj_res, { token: lmj_token, user: lmj_user }, '登录成功');
}

// 函数功能：注销当前 Bearer 会话，令牌立即失效
function lmj_handleLogout(lmj_req, lmj_res) {
  lmj_sessionStore.delete(lmj_req.lmj_token);
  return lmj_ok(lmj_res, null, '退出登录成功');
}

// 函数功能：返回当前用户公开资料和真实收藏总数
async function lmj_handleProfile(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    'SELECT COUNT(*) AS favoriteCount FROM lmj_favorites WHERE lmj_user_id = ?',
    [lmj_req.lmj_user.id]
  );
  return lmj_ok(lmj_res, {
    user: lmj_req.lmj_user,
    favoriteCount: Number(lmj_result[0][0].favoriteCount)
  });
}

// 函数功能：按收藏时间倒序返回当前用户收藏的文章及 favoritedAt
async function lmj_handleFavorites(lmj_req, lmj_res) {
  const lmj_result = await lmj_getPool().execute(
    `SELECT ${lmj_articleFields},f.lmj_created_at AS lmj_favorited_at
      FROM lmj_favorites f JOIN lmj_articles a ON a.id = f.lmj_article_id
      JOIN lmj_categories c ON c.id = a.lmj_category_id
      WHERE f.lmj_user_id = ? AND a.lmj_status = 'published'
      ORDER BY f.lmj_created_at DESC,f.id DESC`,
    [lmj_req.lmj_user.id]
  );
  return lmj_ok(lmj_res, lmj_result[0].map(lmj_mapFavoriteArticle));
}

// 函数功能：切换当前用户对指定文章的收藏状态并返回 favorited
async function lmj_handleFavoriteToggle(lmj_req, lmj_res) {
  const lmj_articleId = lmj_parseId(lmj_req.body?.articleId);
  if (!lmj_articleId) {
    return lmj_fail(lmj_res, 400, '请提供有效文章编号', 400);
  }
  const lmj_articleResult = await lmj_getPool().execute(
    "SELECT id FROM lmj_articles WHERE id = ? AND lmj_status = 'published'",
    [lmj_articleId]
  );
  if (!lmj_articleResult[0][0]) {
    return lmj_fail(lmj_res, 404, '文章不存在或尚未发布', 404);
  }
  const lmj_existingResult = await lmj_getPool().execute(
    'SELECT id FROM lmj_favorites WHERE lmj_user_id = ? AND lmj_article_id = ?',
    [lmj_req.lmj_user.id, lmj_articleId]
  );
  if (lmj_existingResult[0][0]) {
    await lmj_getPool().execute('DELETE FROM lmj_favorites WHERE id = ?', [lmj_existingResult[0][0].id]);
    return lmj_ok(lmj_res, { favorited: false }, '已取消收藏');
  }
  await lmj_getPool().execute(
    'INSERT INTO lmj_favorites (lmj_user_id,lmj_article_id) VALUES (?,?)',
    [lmj_req.lmj_user.id, lmj_articleId]
  );
  return lmj_ok(lmj_res, { favorited: true }, '收藏成功');
}

// 函数功能：优先调用完整配置的 OpenAI 兼容模型，失败时回退到真实文章检索回答
async function lmj_handleAIChat(lmj_req, lmj_res) {
  const lmj_message = lmj_text(lmj_req.body?.message, 501);
  if (!lmj_message || lmj_message.length > 500) {
    return lmj_fail(lmj_res, 400, '提问内容不能为空且不能超过 500 字符', 400);
  }
  const lmj_references = await lmj_findAIReferences(lmj_message);
  const lmj_suggestions = lmj_references.map(lmj_mapAISuggestion);
  const lmj_apiKey = process.env.LMJ_LLM_API_KEY;
  const lmj_baseUrl = process.env.LMJ_LLM_BASE_URL;
  const lmj_model = process.env.LMJ_LLM_MODEL;
  if (lmj_apiKey && lmj_baseUrl && lmj_model) {
    try {
      const lmj_context = lmj_references.map(lmj_mapAIContext).join('\n');
      const lmj_response = await fetch(`${lmj_baseUrl.replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${lmj_apiKey}`
        },
        body: JSON.stringify({
          model: lmj_model,
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content: `你是游戏攻略助手，用中文给出具体、克制且不虚构版本事实的回答。以下是本地文章参考资料：\n${lmj_context || '暂无匹配资料'}`
            },
            { role: 'user', content: lmj_message }
          ]
        }),
        signal: AbortSignal.timeout(20000)
      });
      if (!lmj_response.ok) {
        throw new Error(`大模型服务返回 HTTP ${lmj_response.status}`);
      }
      const lmj_payload = await lmj_response.json();
      const lmj_reply = lmj_payload.choices?.[0]?.message?.content;
      if (!lmj_reply) {
        throw new Error('大模型服务未返回有效文本');
      }
      return lmj_ok(lmj_res, { reply: lmj_reply, mode: 'llm', suggestions: lmj_suggestions });
    } catch (lmj_error) {
      console.error('[大模型调用失败，已回退本地检索]', lmj_error.message);
    }
  }
  return lmj_ok(lmj_res, {
    reply: lmj_buildLocalReply(lmj_message, lmj_references),
    mode: 'local',
    suggestions: lmj_suggestions
  });
}

// 函数功能：转换后台分类分布统计行
function lmj_mapCategoryDistribution(lmj_row) {
  return { name: lmj_row.lmj_name, total: Number(lmj_row.total) };
}

// 函数功能：转换后台热门文章统计行
function lmj_mapTopArticle(lmj_row) {
  return { title: lmj_row.lmj_title, views: Number(lmj_row.lmj_views) };
}

// 函数功能：生成本地时区 YYYY-MM-DD 日期字符串
function lmj_formatDate(lmj_date) {
  const lmj_year = lmj_date.getFullYear();
  const lmj_month = String(lmj_date.getMonth() + 1).padStart(2, '0');
  const lmj_day = String(lmj_date.getDate()).padStart(2, '0');
  return `${lmj_year}-${lmj_month}-${lmj_day}`;
}

// 函数功能：返回后台总量、分类分布、近七天发文趋势和热门文章
async function lmj_handleAdminStats(lmj_req, lmj_res) {
  const lmj_pool = lmj_getPool();
  const lmj_totalResult = await lmj_pool.execute(
    `SELECT
      (SELECT COUNT(*) FROM lmj_articles) AS articles,
      (SELECT COUNT(*) FROM lmj_users) AS users,
      (SELECT COUNT(*) FROM lmj_favorites) AS favorites,
      (SELECT COALESCE(SUM(lmj_views),0) FROM lmj_articles) AS views`
  );
  const lmj_categoryResult = await lmj_pool.execute(
    `SELECT c.lmj_name,COUNT(a.id) AS total FROM lmj_categories c
      LEFT JOIN lmj_articles a ON a.lmj_category_id = c.id
      GROUP BY c.id,c.lmj_name ORDER BY c.lmj_sort ASC,c.id ASC`
  );
  const lmj_trendResult = await lmj_pool.execute(
    `SELECT DATE_FORMAT(lmj_created_at,'%Y-%m-%d') AS day,COUNT(*) AS total
      FROM lmj_articles WHERE lmj_created_at >= DATE_SUB(CURDATE(),INTERVAL 6 DAY)
      GROUP BY DATE(lmj_created_at) ORDER BY day ASC`
  );
  const lmj_topResult = await lmj_pool.execute(
    'SELECT lmj_title,lmj_views FROM lmj_articles ORDER BY lmj_views DESC,id ASC LIMIT 5'
  );
  const lmj_trendMap = new Map();
  for (const lmj_row of lmj_trendResult[0]) {
    lmj_trendMap.set(lmj_row.day, Number(lmj_row.total));
  }
  const lmj_weekTrend = [];
  for (let lmj_offset = 6; lmj_offset >= 0; lmj_offset -= 1) {
    const lmj_date = new Date();
    lmj_date.setHours(12, 0, 0, 0);
    lmj_date.setDate(lmj_date.getDate() - lmj_offset);
    const lmj_day = lmj_formatDate(lmj_date);
    lmj_weekTrend.push({ day: lmj_day, total: lmj_trendMap.get(lmj_day) || 0 });
  }
  const lmj_totals = lmj_totalResult[0][0];
  return lmj_ok(lmj_res, {
    totals: {
      articles: Number(lmj_totals.articles),
      users: Number(lmj_totals.users),
      favorites: Number(lmj_totals.favorites),
      views: Number(lmj_totals.views)
    },
    categoryDist: lmj_categoryResult[0].map(lmj_mapCategoryDistribution),
    weekTrend: lmj_weekTrend,
    topArticles: lmj_topResult[0].map(lmj_mapTopArticle)
  });
}

// 函数功能：后台文章关键词搜索与分页，包含草稿和正文
async function lmj_handleAdminArticleList(lmj_req, lmj_res) {
  const lmj_keyword = lmj_text(lmj_req.query.kw, 80);
  const lmj_pageNumber = lmj_page(lmj_req.query.page);
  const lmj_pageSize = lmj_size(lmj_req.query.size, 10);
  const lmj_params = [];
  let lmj_where = '1 = 1';
  if (lmj_keyword) {
    lmj_where = '(a.lmj_title LIKE ? OR a.lmj_summary LIKE ? OR a.lmj_author LIKE ?)';
    const lmj_pattern = `%${lmj_keyword}%`;
    lmj_params.push(lmj_pattern, lmj_pattern, lmj_pattern);
  }
  const lmj_pool = lmj_getPool();
  const lmj_countResult = await lmj_pool.execute(
    `SELECT COUNT(*) AS total FROM lmj_articles a WHERE ${lmj_where}`,
    lmj_params
  );
  const lmj_listResult = await lmj_pool.execute(
    `SELECT ${lmj_articleFields} FROM lmj_articles a
      JOIN lmj_categories c ON c.id = a.lmj_category_id WHERE ${lmj_where}
      ORDER BY a.lmj_created_at DESC,a.id DESC LIMIT ? OFFSET ?`,
    [...lmj_params, lmj_pageSize, (lmj_pageNumber - 1) * lmj_pageSize]
  );
  return lmj_ok(lmj_res, {
    total: Number(lmj_countResult[0][0].total),
    page: lmj_pageNumber,
    size: lmj_pageSize,
    list: lmj_listResult[0].map(lmj_mapAdminArticle)
  });
}

// 函数功能：后台文章行转换并包含正文
function lmj_mapAdminArticle(lmj_row) {
  return lmj_mapArticle(lmj_row, true);
}

// 函数功能：后台新增文章，校验分类并返回真实 insertId
async function lmj_handleAdminArticleCreate(lmj_req, lmj_res) {
  const lmj_input = lmj_articleInput(lmj_req.body || {});
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  if (!await lmj_categoryExists(lmj_input.value.categoryId)) {
    return lmj_fail(lmj_res, 400, '所选文章分类不存在', 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_result = await lmj_getPool().execute(
    `INSERT INTO lmj_articles
      (lmj_title,lmj_category_id,lmj_summary,lmj_content,lmj_cover,lmj_author,lmj_views,lmj_likes,lmj_is_top,lmj_status)
      VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [lmj_value.title, lmj_value.categoryId, lmj_value.summary, lmj_value.content, lmj_value.cover,
      lmj_value.author, lmj_value.views, lmj_value.likes, lmj_value.isTop, lmj_value.status]
  );
  return lmj_ok(lmj_res, { id: Number(lmj_result[0].insertId) }, '文章创建成功');
}

// 函数功能：后台编辑文章，支持局部字段并返回真实 affectedRows
async function lmj_handleAdminArticleUpdate(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '文章编号不合法', 400);
  }
  const lmj_pool = lmj_getPool();
  const lmj_existingResult = await lmj_pool.execute('SELECT * FROM lmj_articles WHERE id = ?', [lmj_id]);
  if (!lmj_existingResult[0][0]) {
    return lmj_fail(lmj_res, 404, '文章不存在', 404);
  }
  const lmj_input = lmj_articleInput(lmj_req.body || {}, lmj_existingResult[0][0]);
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  if (!await lmj_categoryExists(lmj_input.value.categoryId)) {
    return lmj_fail(lmj_res, 400, '所选文章分类不存在', 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_result = await lmj_pool.execute(
    `UPDATE lmj_articles SET lmj_title = ?,lmj_category_id = ?,lmj_summary = ?,lmj_content = ?,
      lmj_cover = ?,lmj_author = ?,lmj_views = ?,lmj_likes = ?,lmj_is_top = ?,lmj_status = ? WHERE id = ?`,
    [lmj_value.title, lmj_value.categoryId, lmj_value.summary, lmj_value.content, lmj_value.cover,
      lmj_value.author, lmj_value.views, lmj_value.likes, lmj_value.isTop, lmj_value.status, lmj_id]
  );
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '文章更新成功');
}

// 函数功能：后台删除文章及其级联收藏并返回真实 affectedRows
async function lmj_handleAdminArticleDelete(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '文章编号不合法', 400);
  }
  const lmj_result = await lmj_getPool().execute('DELETE FROM lmj_articles WHERE id = ?', [lmj_id]);
  if (lmj_result[0].affectedRows === 0) {
    return lmj_fail(lmj_res, 404, '文章不存在', 404);
  }
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '文章删除成功');
}

// 函数功能：转换后台分类行并附带文章计数和创建时间
function lmj_mapAdminCategory(lmj_row) {
  return {
    ...lmj_mapCategory(lmj_row),
    createdAt: lmj_row.lmj_created_at,
    articleCount: Number(lmj_row.articleCount)
  };
}

// 函数功能：后台分类关键词搜索分页并统计各分类文章数
async function lmj_handleAdminCategoryList(lmj_req, lmj_res) {
  const lmj_keyword = lmj_text(lmj_req.query.kw, 80);
  const lmj_pageNumber = lmj_page(lmj_req.query.page);
  const lmj_pageSize = lmj_size(lmj_req.query.size, 10);
  const lmj_params = [];
  let lmj_where = '1 = 1';
  if (lmj_keyword) {
    lmj_where = '(c.lmj_name LIKE ? OR c.lmj_slug LIKE ?)';
    const lmj_pattern = `%${lmj_keyword}%`;
    lmj_params.push(lmj_pattern, lmj_pattern);
  }
  const lmj_pool = lmj_getPool();
  const lmj_countResult = await lmj_pool.execute(
    `SELECT COUNT(*) AS total FROM lmj_categories c WHERE ${lmj_where}`,
    lmj_params
  );
  const lmj_listResult = await lmj_pool.execute(
    `SELECT c.*,COUNT(a.id) AS articleCount FROM lmj_categories c
      LEFT JOIN lmj_articles a ON a.lmj_category_id = c.id WHERE ${lmj_where}
      GROUP BY c.id,c.lmj_name,c.lmj_slug,c.lmj_sort,c.lmj_created_at
      ORDER BY c.lmj_sort ASC,c.id ASC LIMIT ? OFFSET ?`,
    [...lmj_params, lmj_pageSize, (lmj_pageNumber - 1) * lmj_pageSize]
  );
  return lmj_ok(lmj_res, {
    total: Number(lmj_countResult[0][0].total),
    page: lmj_pageNumber,
    size: lmj_pageSize,
    list: lmj_listResult[0].map(lmj_mapAdminCategory)
  });
}

// 函数功能：后台新增分类并返回真实 insertId
async function lmj_handleAdminCategoryCreate(lmj_req, lmj_res) {
  const lmj_input = lmj_categoryInput(lmj_req.body || {});
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_result = await lmj_getPool().execute(
    'INSERT INTO lmj_categories (lmj_name,lmj_slug,lmj_sort) VALUES (?,?,?)',
    [lmj_value.name, lmj_value.slug, lmj_value.sort]
  );
  return lmj_ok(lmj_res, { id: Number(lmj_result[0].insertId) }, '分类创建成功');
}

// 函数功能：后台编辑分类并返回真实 affectedRows
async function lmj_handleAdminCategoryUpdate(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '分类编号不合法', 400);
  }
  const lmj_pool = lmj_getPool();
  const lmj_existingResult = await lmj_pool.execute('SELECT * FROM lmj_categories WHERE id = ?', [lmj_id]);
  if (!lmj_existingResult[0][0]) {
    return lmj_fail(lmj_res, 404, '分类不存在', 404);
  }
  const lmj_input = lmj_categoryInput(lmj_req.body || {}, lmj_existingResult[0][0]);
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_result = await lmj_pool.execute(
    'UPDATE lmj_categories SET lmj_name = ?,lmj_slug = ?,lmj_sort = ? WHERE id = ?',
    [lmj_value.name, lmj_value.slug, lmj_value.sort, lmj_id]
  );
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '分类更新成功');
}

// 函数功能：后台删除无文章分类，有关联文章时明确拒绝操作
async function lmj_handleAdminCategoryDelete(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '分类编号不合法', 400);
  }
  const lmj_pool = lmj_getPool();
  const lmj_articleResult = await lmj_pool.execute(
    'SELECT COUNT(*) AS articleCount FROM lmj_articles WHERE lmj_category_id = ?',
    [lmj_id]
  );
  if (Number(lmj_articleResult[0][0].articleCount) > 0) {
    return lmj_fail(lmj_res, 409, '该分类下仍有文章，不能删除', 409);
  }
  const lmj_result = await lmj_pool.execute('DELETE FROM lmj_categories WHERE id = ?', [lmj_id]);
  if (lmj_result[0].affectedRows === 0) {
    return lmj_fail(lmj_res, 404, '分类不存在', 404);
  }
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '分类删除成功');
}

// 函数功能：转换后台用户行并附带收藏数和创建时间，不包含密码或盐
function lmj_mapAdminUser(lmj_row) {
  return {
    ...lmj_mapUser(lmj_row),
    createdAt: lmj_row.lmj_created_at,
    favoriteCount: Number(lmj_row.favoriteCount)
  };
}

// 函数功能：后台用户关键词搜索与分页，结果仅含安全公开字段
async function lmj_handleAdminUserList(lmj_req, lmj_res) {
  const lmj_keyword = lmj_text(lmj_req.query.kw, 80);
  const lmj_pageNumber = lmj_page(lmj_req.query.page);
  const lmj_pageSize = lmj_size(lmj_req.query.size, 10);
  const lmj_params = [];
  let lmj_where = '1 = 1';
  if (lmj_keyword) {
    lmj_where = '(u.lmj_username LIKE ? OR u.lmj_email LIKE ?)';
    const lmj_pattern = `%${lmj_keyword}%`;
    lmj_params.push(lmj_pattern, lmj_pattern);
  }
  const lmj_pool = lmj_getPool();
  const lmj_countResult = await lmj_pool.execute(
    `SELECT COUNT(*) AS total FROM lmj_users u WHERE ${lmj_where}`,
    lmj_params
  );
  const lmj_listResult = await lmj_pool.execute(
    `SELECT u.id,u.lmj_username,u.lmj_email,u.lmj_avatar,u.lmj_role,u.lmj_created_at,
      COUNT(f.id) AS favoriteCount FROM lmj_users u
      LEFT JOIN lmj_favorites f ON f.lmj_user_id = u.id WHERE ${lmj_where}
      GROUP BY u.id,u.lmj_username,u.lmj_email,u.lmj_avatar,u.lmj_role,u.lmj_created_at
      ORDER BY u.lmj_created_at DESC,u.id DESC LIMIT ? OFFSET ?`,
    [...lmj_params, lmj_pageSize, (lmj_pageNumber - 1) * lmj_pageSize]
  );
  return lmj_ok(lmj_res, {
    total: Number(lmj_countResult[0][0].total),
    page: lmj_pageNumber,
    size: lmj_pageSize,
    list: lmj_listResult[0].map(lmj_mapAdminUser)
  });
}

// 函数功能：后台新增用户，独立盐哈希密码并返回真实 insertId
async function lmj_handleAdminUserCreate(lmj_req, lmj_res) {
  const lmj_input = lmj_userInput(lmj_req.body || {});
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_pool = lmj_getPool();
  const lmj_duplicateResult = await lmj_pool.execute(
    'SELECT id FROM lmj_users WHERE lmj_username = ? OR lmj_email = ?',
    [lmj_value.username, lmj_value.email]
  );
  if (lmj_duplicateResult[0].length > 0) {
    return lmj_fail(lmj_res, 409, '用户名或邮箱已存在', 409);
  }
  const lmj_salt = lmj_crypto.randomBytes(16).toString('hex');
  const lmj_passwordHash = lmj_hashPassword(lmj_value.password, lmj_salt);
  const lmj_result = await lmj_pool.execute(
    `INSERT INTO lmj_users
      (lmj_username,lmj_password,lmj_salt,lmj_email,lmj_avatar,lmj_role) VALUES (?,?,?,?,?,?)`,
    [lmj_value.username, lmj_passwordHash, lmj_salt, lmj_value.email, lmj_value.avatar, lmj_value.role]
  );
  return lmj_ok(lmj_res, { id: Number(lmj_result[0].insertId) }, '用户创建成功');
}

// 函数功能：后台编辑用户，可选重置密码且永不返回密码字段
async function lmj_handleAdminUserUpdate(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '用户编号不合法', 400);
  }
  const lmj_pool = lmj_getPool();
  const lmj_existingResult = await lmj_pool.execute('SELECT * FROM lmj_users WHERE id = ?', [lmj_id]);
  if (!lmj_existingResult[0][0]) {
    return lmj_fail(lmj_res, 404, '用户不存在', 404);
  }
  const lmj_input = lmj_userInput(lmj_req.body || {}, lmj_existingResult[0][0]);
  if (lmj_input.error) {
    return lmj_fail(lmj_res, 400, lmj_input.error, 400);
  }
  const lmj_value = lmj_input.value;
  const lmj_duplicateResult = await lmj_pool.execute(
    'SELECT id FROM lmj_users WHERE (lmj_username = ? OR lmj_email = ?) AND id <> ?',
    [lmj_value.username, lmj_value.email, lmj_id]
  );
  if (lmj_duplicateResult[0].length > 0) {
    return lmj_fail(lmj_res, 409, '用户名或邮箱已存在', 409);
  }
  let lmj_passwordHash = lmj_existingResult[0][0].lmj_password;
  let lmj_salt = lmj_existingResult[0][0].lmj_salt;
  if (lmj_value.password) {
    lmj_salt = lmj_crypto.randomBytes(16).toString('hex');
    lmj_passwordHash = lmj_hashPassword(lmj_value.password, lmj_salt);
  }
  const lmj_result = await lmj_pool.execute(
    `UPDATE lmj_users SET lmj_username = ?,lmj_password = ?,lmj_salt = ?,lmj_email = ?,
      lmj_avatar = ?,lmj_role = ? WHERE id = ?`,
    [lmj_value.username, lmj_passwordHash, lmj_salt, lmj_value.email,
      lmj_value.avatar, lmj_value.role, lmj_id]
  );
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '用户更新成功');
}

// 函数功能：后台删除其他用户并级联收藏，明确禁止删除当前登录自己
async function lmj_handleAdminUserDelete(lmj_req, lmj_res) {
  const lmj_id = lmj_parseId(lmj_req.params.id);
  if (!lmj_id) {
    return lmj_fail(lmj_res, 400, '用户编号不合法', 400);
  }
  if (lmj_id === Number(lmj_req.lmj_user.id)) {
    return lmj_fail(lmj_res, 400, '不能删除当前登录的管理员自己', 400);
  }
  const lmj_result = await lmj_getPool().execute('DELETE FROM lmj_users WHERE id = ?', [lmj_id]);
  if (lmj_result[0].affectedRows === 0) {
    return lmj_fail(lmj_res, 404, '用户不存在', 404);
  }
  return lmj_ok(lmj_res, { affectedRows: Number(lmj_result[0].affectedRows) }, '用户删除成功');
}

// 函数功能：返回发现页顶部轮播 banner 列表，按排序输出
async function lmj_handleBanners(lmj_req, lmj_res) {
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_title, lmj_subtitle, lmj_button_text, lmj_image, lmj_link FROM lmj_banners ORDER BY lmj_sort ASC, id ASC'
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    title: lmj_row.lmj_title,
    subtitle: lmj_row.lmj_subtitle,
    buttonText: lmj_row.lmj_button_text,
    image: lmj_row.lmj_image,
    link: lmj_row.lmj_link
  })));
}

// 函数功能：返回赛程比分卡数据，供首页与电竞页共用
async function lmj_handleMatches(lmj_req, lmj_res) {
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_event, lmj_team_a, lmj_logo_a, lmj_score_a, lmj_team_b, lmj_logo_b, lmj_score_b, lmj_status, lmj_time_text FROM lmj_matches ORDER BY lmj_sort ASC, id ASC'
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    event: lmj_row.lmj_event,
    teamA: lmj_row.lmj_team_a,
    logoA: lmj_row.lmj_logo_a,
    scoreA: Number(lmj_row.lmj_score_a),
    teamB: lmj_row.lmj_team_b,
    logoB: lmj_row.lmj_logo_b,
    scoreB: Number(lmj_row.lmj_score_b),
    status: lmj_row.lmj_status,
    timeText: lmj_row.lmj_time_text
  })));
}

// 函数功能：返回国服榜符文排行，可按段位筛选，默认综合
async function lmj_handleRuneRank(lmj_req, lmj_res) {
  const lmj_tier = lmj_text(lmj_req.query.tier, 20) || '综合';
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_tier, lmj_rank_no, lmj_name, lmj_score, lmj_win_rate, lmj_icon, lmj_heroes, lmj_update_text FROM lmj_runes WHERE lmj_tier = ? ORDER BY lmj_rank_no ASC',
    [lmj_tier]
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => {
    let lmj_heroes = [];
    try {
      lmj_heroes = JSON.parse(lmj_row.lmj_heroes);
    } catch (lmj_error) {
      lmj_heroes = [];
    }
    return {
      id: Number(lmj_row.id),
      tier: lmj_row.lmj_tier,
      rankNo: Number(lmj_row.lmj_rank_no),
      name: lmj_row.lmj_name,
      score: Number(lmj_row.lmj_score),
      winRate: Number(lmj_row.lmj_win_rate),
      icon: lmj_row.lmj_icon,
      heroes: lmj_heroes,
      updateText: lmj_row.lmj_update_text
    };
  }));
}

// 函数功能：返回电竞页内容块，可按类型筛选
async function lmj_handleEsports(lmj_req, lmj_res) {
  const lmj_type = lmj_text(lmj_req.query.type, 20);
  const lmj_pool = lmj_getPool();
  const lmj_rows = lmj_type
    ? await lmj_pool.query('SELECT id, lmj_type, lmj_title, lmj_content, lmj_author, lmj_likes, lmj_image, lmj_date_text FROM lmj_esports_items WHERE lmj_type = ? ORDER BY lmj_sort ASC', [lmj_type])
    : await lmj_pool.query('SELECT id, lmj_type, lmj_title, lmj_content, lmj_author, lmj_likes, lmj_image, lmj_date_text FROM lmj_esports_items ORDER BY lmj_sort ASC');
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    type: lmj_row.lmj_type,
    title: lmj_row.lmj_title,
    content: lmj_row.lmj_content,
    author: lmj_row.lmj_author,
    likes: Number(lmj_row.lmj_likes),
    image: lmj_row.lmj_image,
    dateText: lmj_row.lmj_date_text
  })));
}

// 函数功能：返回消息列表
async function lmj_handleMessages(lmj_req, lmj_res) {
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_name, lmj_avatar, lmj_preview, lmj_time_text, lmj_badge, lmj_is_ai FROM lmj_messages ORDER BY lmj_sort ASC'
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    name: lmj_row.lmj_name,
    avatar: lmj_row.lmj_avatar,
    preview: lmj_row.lmj_preview,
    timeText: lmj_row.lmj_time_text,
    badge: Number(lmj_row.lmj_badge),
    isAi: Boolean(Number(lmj_row.lmj_is_ai))
  })));
}

// 函数功能：返回好友列表
async function lmj_handleFriends(lmj_req, lmj_res) {
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_name, lmj_avatar, lmj_level, lmj_tier, lmj_status_text, lmj_status_color, lmj_sub_text, lmj_team_tag FROM lmj_friends ORDER BY lmj_sort ASC'
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    name: lmj_row.lmj_name,
    avatar: lmj_row.lmj_avatar,
    level: Number(lmj_row.lmj_level),
    tier: lmj_row.lmj_tier,
    statusText: lmj_row.lmj_status_text,
    statusColor: lmj_row.lmj_status_color,
    subText: lmj_row.lmj_sub_text,
    teamTag: lmj_row.lmj_team_tag
  })));
}

// 函数功能：返回商城商品列表，可按分类筛选
async function lmj_handleShop(lmj_req, lmj_res) {
  const lmj_category = lmj_text(lmj_req.query.category, 40);
  const lmj_pool = lmj_getPool();
  const lmj_rows = lmj_category
    ? await lmj_pool.query('SELECT id, lmj_category, lmj_name, lmj_champion, lmj_price, lmj_price_unit, lmj_image, lmj_tag FROM lmj_shop_items WHERE lmj_category = ? ORDER BY lmj_sort ASC', [lmj_category])
    : await lmj_pool.query('SELECT id, lmj_category, lmj_name, lmj_champion, lmj_price, lmj_price_unit, lmj_image, lmj_tag FROM lmj_shop_items ORDER BY lmj_sort ASC');
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    category: lmj_row.lmj_category,
    name: lmj_row.lmj_name,
    champion: lmj_row.lmj_champion,
    price: Number(lmj_row.lmj_price),
    priceUnit: lmj_row.lmj_price_unit,
    image: lmj_row.lmj_image,
    tag: lmj_row.lmj_tag
  })));
}

// 函数功能：返回我的页动态流，可按类型筛选（game/community）
async function lmj_handleDynamics(lmj_req, lmj_res) {
  const lmj_type = lmj_text(lmj_req.query.type, 20);
  const lmj_pool = lmj_getPool();
  const lmj_rows = lmj_type
    ? await lmj_pool.query('SELECT id, lmj_game, lmj_time_text, lmj_title, lmj_detail, lmj_image, lmj_type FROM lmj_dynamics WHERE lmj_type = ? ORDER BY lmj_sort ASC', [lmj_type])
    : await lmj_pool.query('SELECT id, lmj_game, lmj_time_text, lmj_title, lmj_detail, lmj_image, lmj_type FROM lmj_dynamics ORDER BY lmj_sort ASC');
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    game: lmj_row.lmj_game,
    timeText: lmj_row.lmj_time_text,
    title: lmj_row.lmj_title,
    detail: lmj_row.lmj_detail,
    image: lmj_row.lmj_image,
    type: lmj_row.lmj_type
  })));
}

// 函数功能：按 key 返回个人资料 JSON 数据（资产/能力/时刻/战绩）
async function lmj_handleProfileData(lmj_req, lmj_res) {
  const lmj_key = lmj_text(lmj_req.query.key, 40);
  if (!lmj_key) {
    return lmj_fail(lmj_res, 400, '缺少数据标识 key', 400);
  }
  const lmj_rows = await lmj_getPool().execute(
    'SELECT lmj_key, lmj_data FROM lmj_profile_data WHERE lmj_key = ?',
    [lmj_key]
  );
  if (!lmj_rows[0][0]) {
    return lmj_fail(lmj_res, 404, '未找到对应数据', 404);
  }
  let lmj_payload = null;
  try {
    lmj_payload = JSON.parse(lmj_rows[0][0].lmj_data);
  } catch (lmj_error) {
    lmj_payload = null;
  }
  return lmj_ok(lmj_res, { key: lmj_rows[0][0].lmj_key, data: lmj_payload });
}

// 函数功能：保存搭子申请（选项 + 授权状态），并返回排队人数
async function lmj_handleMateApply(lmj_req, lmj_res) {
  const lmj_body = lmj_req.body || {};
  const lmj_username = lmj_text(lmj_body.username, 30);
  const lmj_option = lmj_text(lmj_body.option, 60);
  if (!lmj_username || !lmj_option) {
    return lmj_fail(lmj_res, 400, '用户名与选项不能为空', 400);
  }
  const lmj_agreed = lmj_body.agreed ? 1 : 0;
  if (!lmj_agreed) {
    return lmj_fail(lmj_res, 400, '请先勾选授权后再提交申请', 400);
  }
  const lmj_result = await lmj_getPool().execute(
    'INSERT INTO lmj_mate_requests (lmj_username, lmj_option, lmj_agreed) VALUES (?, ?, ?)',
    [lmj_username, lmj_option, lmj_agreed]
  );
  const lmj_total = await lmj_getPool().query('SELECT COUNT(*) AS total FROM lmj_mate_requests');
  return lmj_ok(lmj_res, {
    id: Number(lmj_result[0].insertId),
    total: Number(lmj_total[0][0].total)
  }, '搭子申请提交成功，正在为你精准匹配');
}

// 函数功能：返回最近的搭子申请记录，用于大厅展示
async function lmj_handleMateRequests(lmj_req, lmj_res) {
  const lmj_rows = await lmj_getPool().query(
    'SELECT id, lmj_username, lmj_option, lmj_agreed, lmj_created_at FROM lmj_mate_requests ORDER BY lmj_created_at DESC LIMIT 20'
  );
  return lmj_ok(lmj_res, lmj_rows[0].map((lmj_row) => ({
    id: Number(lmj_row.id),
    username: lmj_row.lmj_username,
    option: lmj_row.lmj_option,
    agreed: Boolean(Number(lmj_row.lmj_agreed)),
    createdAt: lmj_row.lmj_created_at
  })));
}

// 函数功能：统一处理未知 API 路径并保持标准 JSON 结构
function lmj_handleApiNotFound(lmj_req, lmj_res) {
  return lmj_fail(lmj_res, 404, '接口不存在', 404);
}

// 函数功能：统一记录不含凭据的异常信息并返回 500 JSON
function lmj_handleError(lmj_error, lmj_req, lmj_res, lmj_next) {
  console.error('[接口异常]', lmj_req.method, lmj_req.originalUrl, lmj_error.code || 'UNKNOWN', lmj_error.message);
  if (lmj_res.headersSent) {
    return lmj_next(lmj_error);
  }
  if (lmj_error.code === 'ER_DUP_ENTRY') {
    return lmj_fail(lmj_res, 409, '数据已存在，请检查唯一字段', 409);
  }
  if (lmj_error.code === 'ER_NO_REFERENCED_ROW_2' || lmj_error.code === 'ER_ROW_IS_REFERENCED_2') {
    return lmj_fail(lmj_res, 400, '关联数据约束不允许此操作', 400);
  }
  return lmj_fail(lmj_res, 500, '服务器内部错误，请稍后重试', 500);
}

lmj_app.get('/api/health', lmj_handleHealth);
lmj_app.post('/api/db-test', lmj_handleDbTest);
lmj_app.get('/api/news', lmj_handleNews);
lmj_app.get('/api/gallery', lmj_handleGallery);
lmj_app.get('/api/categories/list', lmj_handleCategories);
lmj_app.get('/api/site/overview', lmj_handleSiteOverview);
lmj_app.get('/api/articles/list', lmj_handleArticleList);
lmj_app.get('/api/articles/search', lmj_handleArticleSearch);
lmj_app.get('/api/articles/detail', lmj_handleArticleDetail);
lmj_app.get('/api/articles/recommend', lmj_handleArticleRecommend);
lmj_app.post('/api/articles/:id/like', lmj_handleArticleLike);
lmj_app.get('/api/user/captcha', lmj_handleCaptcha);
lmj_app.post('/api/user/register', lmj_handleRegister);
lmj_app.post('/api/user/login', lmj_handleLogin);
lmj_app.post('/api/user/logout', lmj_authenticate, lmj_handleLogout);
lmj_app.get('/api/user/profile', lmj_authenticate, lmj_handleProfile);
lmj_app.get('/api/user/favorites', lmj_authenticate, lmj_handleFavorites);
lmj_app.post('/api/user/favorites/toggle', lmj_authenticate, lmj_handleFavoriteToggle);
lmj_app.post('/api/ai/chat', lmj_handleAIChat);
lmj_app.get('/api/banners', lmj_handleBanners);
lmj_app.get('/api/matches', lmj_handleMatches);
lmj_app.get('/api/runes/rank', lmj_handleRuneRank);
lmj_app.get('/api/esports/list', lmj_handleEsports);
lmj_app.get('/api/messages/list', lmj_handleMessages);
lmj_app.get('/api/friends/list', lmj_handleFriends);
lmj_app.get('/api/shop/list', lmj_handleShop);
lmj_app.get('/api/profile/dynamics', lmj_handleDynamics);
lmj_app.get('/api/profile/data', lmj_handleProfileData);
lmj_app.post('/api/mates/apply', lmj_handleMateApply);
lmj_app.get('/api/mates/requests', lmj_handleMateRequests);
lmj_app.use('/api/admin', lmj_authenticate, lmj_requireAdmin);
lmj_app.get('/api/admin/stats/overview', lmj_handleAdminStats);
lmj_app.get('/api/admin/articles', lmj_handleAdminArticleList);
lmj_app.post('/api/admin/articles', lmj_handleAdminArticleCreate);
lmj_app.put('/api/admin/articles/:id', lmj_handleAdminArticleUpdate);
lmj_app.delete('/api/admin/articles/:id', lmj_handleAdminArticleDelete);
lmj_app.get('/api/admin/categories', lmj_handleAdminCategoryList);
lmj_app.post('/api/admin/categories', lmj_handleAdminCategoryCreate);
lmj_app.put('/api/admin/categories/:id', lmj_handleAdminCategoryUpdate);
lmj_app.delete('/api/admin/categories/:id', lmj_handleAdminCategoryDelete);
lmj_app.get('/api/admin/users', lmj_handleAdminUserList);
lmj_app.post('/api/admin/users', lmj_handleAdminUserCreate);
lmj_app.put('/api/admin/users/:id', lmj_handleAdminUserUpdate);
lmj_app.delete('/api/admin/users/:id', lmj_handleAdminUserDelete);
lmj_app.use('/api', lmj_handleApiNotFound);
lmj_app.use(lmj_express.static(lmj_path.join(__dirname, '../frontend')));
lmj_app.use(lmj_handleError);

// 函数功能：记录数据库启动初始化失败但不关闭 HTTP 健康检查服务
function lmj_onDatabaseInitError(lmj_error) {
  console.error('[数据库初始化失败]', lmj_error.code || 'UNKNOWN', lmj_error.message);
}

// 函数功能：服务监听成功后输出非敏感地址并启动数据库自动初始化
function lmj_onServerListening() {
  console.log(`LMJ 后端服务已启动：http://0.0.0.0:${lmj_port}`);
  lmj_initDatabase().then(lmj_onDatabaseReady).catch(lmj_onDatabaseInitError);
}

// 函数功能：数据库初始化完成后输出版本和公开库名，不输出账号密码
function lmj_onDatabaseReady() {
  const lmj_status = lmj_getDatabaseStatus();
  const lmj_info = lmj_getPublicDatabaseInfo();
  console.log(`MySQL 初始化完成：${lmj_info.database}，版本 ${lmj_status.databaseVersion}`);
}

lmj_app.listen(lmj_port, '0.0.0.0', lmj_onServerListening);
