/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：后台权限、Canvas 图表、三实体搜索分页与增删改查
*/
'use strict';

var lmj_adminState = { entity: 'dashboard', page: 1, size: 6, total: 0, keyword: '', editingId: 0, categories: [] };
var lmj_adminTitles = { dashboard: ['数据总览', '真实统计数据与内容运营概览'], articles: ['文章管理', '发布、修改、搜索与分页管理站内攻略'], categories: ['分类管理', '维护内容栏目与前台筛选顺序'], users: ['用户管理', '管理玩家角色、邮箱与账号状态'] };

// 函数功能：显示后台权限或接口错误并给出下一步入口
function lmj_showAdminMessage(lmj_title, lmj_text, lmj_action) {
  lmj_byId('lmj_adminMessage').innerHTML = lmj_stateBlock(lmj_title, lmj_text, lmj_action || '');
  lmj_byId('lmj_dashboard').hidden = true;
  lmj_byId('lmj_entityPanel').hidden = true;
  lmj_byId('lmj_addButton').hidden = true;
}

// 函数功能：调整 Canvas 分辨率并返回绘图上下文和逻辑尺寸
function lmj_prepareCanvas(lmj_canvas) {
  var lmj_rect = lmj_canvas.getBoundingClientRect();
  var lmj_ratio = Math.min(window.devicePixelRatio || 1, 2);
  var lmj_width = Math.max(280, lmj_rect.width);
  var lmj_height = 260;
  lmj_canvas.width = lmj_width * lmj_ratio;
  lmj_canvas.height = lmj_height * lmj_ratio;
  var lmj_context = lmj_canvas.getContext('2d');
  lmj_context.setTransform(lmj_ratio, 0, 0, lmj_ratio, 0, 0);
  return { ctx: lmj_context, width: lmj_width, height: lmj_height };
}

// 函数功能：根据分类统计接口数据绘制原生 Canvas 柱状图
function lmj_drawCategoryChart(lmj_items) {
  var lmj_setup = lmj_prepareCanvas(lmj_byId('lmj_categoryChart'));
  var lmj_ctx = lmj_setup.ctx;
  var lmj_width = lmj_setup.width;
  var lmj_height = lmj_setup.height;
  var lmj_max = Math.max(1, ...lmj_items.map(function (lmj_item) { return Number(lmj_item.total); }));
  var lmj_pad = 34;
  var lmj_step = (lmj_width - lmj_pad * 2) / Math.max(1, lmj_items.length);
  lmj_ctx.font = '11px Microsoft YaHei';
  lmj_ctx.textAlign = 'center';
  lmj_items.forEach(function (lmj_item, lmj_index) {
    var lmj_barHeight = (lmj_height - 80) * Number(lmj_item.total) / lmj_max;
    var lmj_x = lmj_pad + lmj_index * lmj_step + lmj_step * .2;
    var lmj_y = lmj_height - 42 - lmj_barHeight;
    var lmj_gradient = lmj_ctx.createLinearGradient(0, lmj_y, 0, lmj_height - 42);
    lmj_gradient.addColorStop(0, '#c9aa6b');
    lmj_gradient.addColorStop(1, '#31565b');
    lmj_ctx.fillStyle = lmj_gradient;
    lmj_ctx.fillRect(lmj_x, lmj_y, lmj_step * .6, lmj_barHeight);
    lmj_ctx.fillStyle = '#8d9ba2';
    lmj_ctx.fillText(String(lmj_item.name).slice(0, 4), lmj_x + lmj_step * .3, lmj_height - 20);
    lmj_ctx.fillStyle = '#ead7a7';
    lmj_ctx.fillText(lmj_item.total, lmj_x + lmj_step * .3, lmj_y - 8);
  });
}

// 函数功能：根据七日统计接口数据绘制原生 Canvas 折线图
function lmj_drawTrendChart(lmj_items) {
  var lmj_setup = lmj_prepareCanvas(lmj_byId('lmj_trendChart'));
  var lmj_ctx = lmj_setup.ctx;
  var lmj_width = lmj_setup.width;
  var lmj_height = lmj_setup.height;
  var lmj_max = Math.max(1, ...lmj_items.map(function (lmj_item) { return Number(lmj_item.total); }));
  var lmj_points = lmj_items.map(function (lmj_item, lmj_index) {
    return { x: 35 + lmj_index * ((lmj_width - 70) / Math.max(1, lmj_items.length - 1)), y: lmj_height - 45 - (lmj_height - 90) * Number(lmj_item.total) / lmj_max, day: lmj_item.day, total: lmj_item.total };
  });
  lmj_ctx.strokeStyle = 'rgba(255,255,255,.08)';
  lmj_ctx.beginPath(); lmj_ctx.moveTo(28, lmj_height - 44); lmj_ctx.lineTo(lmj_width - 24, lmj_height - 44); lmj_ctx.stroke();
  lmj_ctx.beginPath();
  lmj_points.forEach(function (lmj_point, lmj_index) { if (lmj_index === 0) lmj_ctx.moveTo(lmj_point.x, lmj_point.y); else lmj_ctx.lineTo(lmj_point.x, lmj_point.y); });
  lmj_ctx.strokeStyle = '#38b8ae'; lmj_ctx.lineWidth = 2; lmj_ctx.stroke();
  lmj_ctx.font = '10px Consolas';
  lmj_ctx.textAlign = 'center';
  lmj_points.forEach(function (lmj_point) {
    lmj_ctx.beginPath(); lmj_ctx.arc(lmj_point.x, lmj_point.y, 4, 0, Math.PI * 2); lmj_ctx.fillStyle = '#0c141b'; lmj_ctx.fill(); lmj_ctx.strokeStyle = '#c9aa6b'; lmj_ctx.stroke();
    lmj_ctx.fillStyle = '#8d9ba2'; lmj_ctx.fillText(String(lmj_point.day).slice(5), lmj_point.x, lmj_height - 20);
    lmj_ctx.fillStyle = '#ead7a7'; lmj_ctx.fillText(lmj_point.total, lmj_point.x, lmj_point.y - 12);
  });
}

// 函数功能：加载后台统计数据并渲染指标、图表和阅读榜
async function lmj_loadDashboard() {
  var lmj_response = await lmj_request('/api/admin/stats/overview');
  if (lmj_response.code === 401) { lmj_showAdminMessage('需要管理员登录', '请使用管理员账号和图形验证码登录后再访问后台。', '<a class="lmj_button" href="login.html?redirect=admin.html">前往管理员登录</a>'); return; }
  if (lmj_response.code === 403) { lmj_showAdminMessage('当前账号没有后台权限', '普通玩家可以阅读与收藏文章，但不能访问管理接口。', '<a class="lmj_button" href="profile.html">返回个人中心</a>'); return; }
  if (lmj_response.code !== 0) { lmj_showAdminMessage('统计数据加载失败', lmj_response.msg, '<a class="lmj_button" href="database.html">检查数据库连接</a>'); return; }
  lmj_byId('lmj_adminMessage').innerHTML = '';
  var lmj_data = lmj_response.data;
  lmj_byId('lmj_metricArticles').textContent = lmj_data.totals.articles;
  lmj_byId('lmj_metricUsers').textContent = lmj_data.totals.users;
  lmj_byId('lmj_metricFavorites').textContent = lmj_data.totals.favorites;
  lmj_byId('lmj_metricViews').textContent = lmj_formatNumber(lmj_data.totals.views);
  lmj_drawCategoryChart(lmj_data.categoryDist);
  lmj_drawTrendChart(lmj_data.weekTrend);
  lmj_byId('lmj_topArticles').innerHTML = lmj_data.topArticles.map(function (lmj_item, lmj_index) { return '<div class="lmj_rank_item"><b>' + String(lmj_index + 1).padStart(2, '0') + '</b><span>' + lmj_escape(lmj_item.title) + '<small class="lmj_muted"> · ' + lmj_formatNumber(lmj_item.views) + ' 阅读</small></span></div>'; }).join('');
}

// 函数功能：按当前实体生成管理表格的表头
function lmj_renderAdminHead() {
  var lmj_heads = {
    articles: '<tr><th>ID</th><th>文章</th><th>分类</th><th>状态</th><th>阅读</th><th>操作</th></tr>',
    categories: '<tr><th>ID</th><th>分类名称</th><th>标识</th><th>排序</th><th>文章数</th><th>操作</th></tr>',
    users: '<tr><th>ID</th><th>账号</th><th>邮箱</th><th>角色</th><th>注册时间</th><th>操作</th></tr>'
  };
  lmj_byId('lmj_tableHead').innerHTML = lmj_heads[lmj_adminState.entity];
}

// 函数功能：将当前实体分页数据渲染为表格与操作按钮
function lmj_renderAdminRows(lmj_items) {
  var lmj_entity = lmj_adminState.entity;
  if (!lmj_items.length) { lmj_byId('lmj_tableBody').innerHTML = '<tr><td colspan="6">没有符合条件的数据。可清空搜索或新增一条记录。</td></tr>'; return; }
  lmj_byId('lmj_tableBody').innerHTML = lmj_items.map(function (lmj_item) {
    var lmj_cells = '';
    if (lmj_entity === 'articles') lmj_cells = '<td>' + lmj_item.id + '</td><td><strong>' + lmj_escape(lmj_item.title) + '</strong><small>' + lmj_escape(lmj_item.author) + '</small></td><td>' + lmj_escape(lmj_item.categoryName) + '</td><td><span class="lmj_admin_badge">' + (lmj_item.status === 'published' ? '已发布' : '已隐藏') + '</span></td><td>' + lmj_formatNumber(lmj_item.views) + '</td>';
    if (lmj_entity === 'categories') lmj_cells = '<td>' + lmj_item.id + '</td><td><strong>' + lmj_escape(lmj_item.name) + '</strong></td><td>' + lmj_escape(lmj_item.slug) + '</td><td>' + lmj_item.sort + '</td><td>' + lmj_item.articleCount + '</td>';
    if (lmj_entity === 'users') lmj_cells = '<td>' + lmj_item.id + '</td><td><strong>' + lmj_escape(lmj_item.username) + '</strong></td><td>' + lmj_escape(lmj_item.email) + '</td><td><span class="lmj_admin_badge">' + (lmj_item.role === 'admin' ? '管理员' : '玩家') + '</span></td><td>' + lmj_formatDate(lmj_item.createdAt) + '</td>';
    return '<tr>' + lmj_cells + '<td><div class="lmj_table_actions"><button data-edit="' + lmj_item.id + '" type="button">编辑</button><button data-delete="' + lmj_item.id + '" type="button">删除</button></div></td></tr>';
  }).join('');
}

// 函数功能：读取当前管理实体的搜索与分页数据
async function lmj_loadEntity() {
  if (lmj_adminState.entity === 'dashboard') { lmj_loadDashboard(); return; }
  var lmj_entity = lmj_adminState.entity;
  lmj_byId('lmj_tableBody').innerHTML = '<tr><td colspan="6">正在读取数据库记录…</td></tr>';
  var lmj_response = await lmj_request('/api/admin/' + lmj_entity + '?kw=' + encodeURIComponent(lmj_adminState.keyword) + '&page=' + lmj_adminState.page + '&size=' + lmj_adminState.size);
  if (lmj_response.code !== 0) { lmj_showAdminMessage('数据读取失败', lmj_response.msg); return; }
  lmj_adminState.total = Number(lmj_response.data.total);
  lmj_adminState.currentRows = lmj_response.data.list;
  lmj_renderAdminHead();
  lmj_renderAdminRows(lmj_response.data.list);
  var lmj_pages = Math.max(1, Math.ceil(lmj_adminState.total / lmj_adminState.size));
  lmj_byId('lmj_pageInfo').textContent = '第 ' + lmj_adminState.page + ' / ' + lmj_pages + ' 页 · 共 ' + lmj_adminState.total + ' 条';
  lmj_byId('lmj_prevPage').disabled = lmj_adminState.page <= 1;
  lmj_byId('lmj_nextPage').disabled = lmj_adminState.page >= lmj_pages;
}

// 函数功能：切换仪表盘或三个管理实体并更新界面
function lmj_switchAdminEntity(lmj_entity) {
  lmj_adminState.entity = lmj_entity;
  lmj_adminState.page = 1;
  lmj_adminState.keyword = '';
  lmj_byId('lmj_adminSearch').value = '';
  lmj_byId('lmj_adminTitle').textContent = lmj_adminTitles[lmj_entity][0];
  lmj_byId('lmj_adminSubtitle').textContent = lmj_adminTitles[lmj_entity][1];
  document.querySelectorAll('[data-entity]').forEach(function (lmj_button) { lmj_button.classList.toggle('lmj_is_active', lmj_button.dataset.entity === lmj_entity); });
  lmj_byId('lmj_dashboard').hidden = lmj_entity !== 'dashboard';
  lmj_byId('lmj_entityPanel').hidden = lmj_entity === 'dashboard';
  lmj_byId('lmj_addButton').hidden = lmj_entity === 'dashboard';
  lmj_byId('lmj_addButton').textContent = '新增' + (lmj_entity === 'articles' ? '文章' : lmj_entity === 'categories' ? '分类' : '用户');
  lmj_loadEntity();
}

// 函数功能：构建文章、分类或用户对应的新增编辑表单
function lmj_buildModalFields(lmj_item) {
  var lmj_entity = lmj_adminState.entity;
  var lmj_data = lmj_item || {};
  if (lmj_entity === 'articles') {
    var lmj_options = lmj_adminState.categories.map(function (lmj_category) { return '<option value="' + lmj_category.id + '"' + (Number(lmj_data.categoryId) === Number(lmj_category.id) ? ' selected' : '') + '>' + lmj_escape(lmj_category.name) + '</option>'; }).join('');
    return '<div class="lmj_field lmj_field_full"><label>文章标题</label><input name="title" value="' + lmj_escape(lmj_data.title) + '" required maxlength="120"></div><div class="lmj_field"><label>所属分类</label><select name="categoryId">' + lmj_options + '</select></div><div class="lmj_field"><label>作者</label><input name="author" value="' + lmj_escape(lmj_data.author || '梁铭巨') + '" required></div><div class="lmj_field lmj_field_full"><label>摘要</label><textarea name="summary" required>' + lmj_escape(lmj_data.summary) + '</textarea></div><div class="lmj_field lmj_field_full"><label>正文</label><textarea name="content" required>' + lmj_escape(lmj_data.content) + '</textarea></div><div class="lmj_field lmj_field_full"><label>本地封面路径</label><input name="cover" value="' + lmj_escape(lmj_data.cover || 'images/ahri.jpg') + '" required></div><div class="lmj_field"><label>是否置顶</label><select name="isTop"><option value="0">普通</option><option value="1"' + (lmj_data.isTop ? ' selected' : '') + '>置顶</option></select></div><div class="lmj_field"><label>发布状态</label><select name="status"><option value="published">发布</option><option value="draft"' + (lmj_data.status === 'draft' ? ' selected' : '') + '>隐藏</option></select></div>';
  }
  if (lmj_entity === 'categories') return '<div class="lmj_field"><label>分类名称</label><input name="name" value="' + lmj_escape(lmj_data.name) + '" required></div><div class="lmj_field"><label>英文标识</label><input name="slug" value="' + lmj_escape(lmj_data.slug) + '" required pattern="[a-z0-9-]+"></div><div class="lmj_field lmj_field_full"><label>显示顺序</label><input name="sort" type="number" min="0" value="' + Number(lmj_data.sort || 99) + '" required></div>';
  return '<div class="lmj_field"><label>用户名</label><input name="username" value="' + lmj_escape(lmj_data.username) + '" required ' + (lmj_adminState.editingId ? 'readonly' : '') + '></div><div class="lmj_field"><label>' + (lmj_adminState.editingId ? '重置密码（留空不变）' : '初始密码') + '</label><input name="password" type="password" ' + (lmj_adminState.editingId ? '' : 'required') + ' minlength="6"></div><div class="lmj_field lmj_field_full"><label>邮箱</label><input name="email" type="email" value="' + lmj_escape(lmj_data.email) + '" required></div><div class="lmj_field"><label>角色</label><select name="role"><option value="user">普通玩家</option><option value="admin"' + (lmj_data.role === 'admin' ? ' selected' : '') + '>管理员</option></select></div><div class="lmj_field"><label>头像路径</label><input name="avatar" value="' + lmj_escape(lmj_data.avatar || '') + '"></div>';
}

// 函数功能：打开新增或编辑弹窗并缓存当前编辑对象
function lmj_openAdminModal(lmj_item) {
  lmj_adminState.editingId = lmj_item ? Number(lmj_item.id) : 0;
  lmj_adminState.currentItem = lmj_item || null;
  lmj_byId('lmj_modalTitle').textContent = (lmj_item ? '编辑' : '新增') + (lmj_adminState.entity === 'articles' ? '文章' : lmj_adminState.entity === 'categories' ? '分类' : '用户');
  lmj_byId('lmj_modalFields').innerHTML = lmj_buildModalFields(lmj_item);
  lmj_byId('lmj_editModal').classList.add('lmj_is_show');
  var lmj_first = lmj_byId('lmj_modalFields').querySelector('input');
  if (lmj_first) lmj_first.focus();
}

// 函数功能：关闭后台编辑弹窗
function lmj_closeAdminModal() {
  lmj_byId('lmj_editModal').classList.remove('lmj_is_show');
}

// 函数功能：从当前表格项中查找编辑对象并打开弹窗
function lmj_editAdminRow(lmj_id) {
  var lmj_item = (lmj_adminState.currentRows || []).find(function (lmj_row) { return Number(lmj_row.id) === Number(lmj_id); });
  if (lmj_item) lmj_openAdminModal(lmj_item);
}

// 函数功能：提交新增或编辑数据到对应 REST 接口
async function lmj_saveAdminRow(lmj_event) {
  lmj_event.preventDefault();
  var lmj_form = lmj_byId('lmj_editForm');
  if (!lmj_form.reportValidity()) return;
  var lmj_body = Object.fromEntries(new FormData(lmj_form).entries());
  if (lmj_adminState.entity === 'articles') { lmj_body.categoryId = Number(lmj_body.categoryId); lmj_body.isTop = Number(lmj_body.isTop); }
  if (lmj_adminState.entity === 'categories') lmj_body.sort = Number(lmj_body.sort);
  if (lmj_adminState.entity === 'users' && !lmj_body.password) delete lmj_body.password;
  var lmj_url = '/api/admin/' + lmj_adminState.entity + (lmj_adminState.editingId ? '/' + lmj_adminState.editingId : '');
  var lmj_button = lmj_byId('lmj_modalSave');
  lmj_button.disabled = true;
  var lmj_response = await lmj_request(lmj_url, { method: lmj_adminState.editingId ? 'PUT' : 'POST', body: lmj_body });
  lmj_button.disabled = false;
  if (lmj_response.code === 0) { lmj_toast(lmj_response.msg); lmj_closeAdminModal(); lmj_loadEntity(); } else lmj_toast(lmj_response.msg, 'error');
}

// 函数功能：确认并删除当前实体记录，删除失败时保留反馈
async function lmj_deleteAdminRow(lmj_id) {
  if (!window.confirm('确认删除 ID 为 ' + lmj_id + ' 的记录？此操作会立即修改数据库。')) return;
  var lmj_response = await lmj_request('/api/admin/' + lmj_adminState.entity + '/' + lmj_id, { method: 'DELETE' });
  if (lmj_response.code === 0) { lmj_toast(lmj_response.msg); lmj_loadEntity(); } else lmj_toast(lmj_response.msg, 'error');
}

// 函数功能：绑定后台导航、搜索、分页、弹窗和表格操作事件
function lmj_initAdminEvents() {
  lmj_byId('lmj_adminNav').addEventListener('click', function (lmj_event) { var lmj_button = lmj_event.target.closest('[data-entity]'); if (lmj_button) lmj_switchAdminEntity(lmj_button.dataset.entity); });
  lmj_byId('lmj_addButton').addEventListener('click', function () { lmj_openAdminModal(null); });
  lmj_byId('lmj_adminSearchButton').addEventListener('click', function () { lmj_adminState.keyword = lmj_byId('lmj_adminSearch').value.trim(); lmj_adminState.page = 1; lmj_loadEntity(); });
  lmj_byId('lmj_adminSearch').addEventListener('keydown', function (lmj_event) { if (lmj_event.key === 'Enter') { lmj_event.preventDefault(); lmj_byId('lmj_adminSearchButton').click(); } });
  lmj_byId('lmj_prevPage').addEventListener('click', function () { if (lmj_adminState.page > 1) { lmj_adminState.page -= 1; lmj_loadEntity(); } });
  lmj_byId('lmj_nextPage').addEventListener('click', function () { if (lmj_adminState.page * lmj_adminState.size < lmj_adminState.total) { lmj_adminState.page += 1; lmj_loadEntity(); } });
  lmj_byId('lmj_tableBody').addEventListener('click', function (lmj_event) { var lmj_edit = lmj_event.target.closest('[data-edit]'); var lmj_delete = lmj_event.target.closest('[data-delete]'); if (lmj_edit) lmj_editAdminRow(lmj_edit.dataset.edit); if (lmj_delete) lmj_deleteAdminRow(lmj_delete.dataset.delete); });
  lmj_byId('lmj_editForm').addEventListener('submit', lmj_saveAdminRow);
  lmj_byId('lmj_modalClose').addEventListener('click', lmj_closeAdminModal);
  lmj_byId('lmj_modalCancel').addEventListener('click', lmj_closeAdminModal);
  lmj_byId('lmj_editModal').addEventListener('click', function (lmj_event) { if (lmj_event.target === lmj_byId('lmj_editModal')) lmj_closeAdminModal(); });
}

// 函数功能：初始化后台分类选项、权限检查和全部交互
async function lmj_initAdminPage() {
  lmj_initAdminEvents();
  var lmj_user = lmj_getUser();
  lmj_byId('lmj_adminUser').textContent = lmj_user ? lmj_user.username + ' · ' + lmj_user.role : '未登录';
  var lmj_categories = await lmj_request('/api/categories/list');
  if (lmj_categories.code === 0) lmj_adminState.categories = lmj_categories.data;
  await lmj_loadDashboard();
}

document.addEventListener('DOMContentLoaded', lmj_initAdminPage);
