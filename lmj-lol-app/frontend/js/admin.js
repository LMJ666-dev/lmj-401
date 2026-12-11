/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：后台管理逻辑 — 管理员鉴权 / 统计图表 / 三实体增删改查与分页
*/

const lmj_adminState = {
  tab: 'articles',
  page: 1,
  size: 8,
  keyword: '',
  editingId: null
};

const lmj_entityConfig = {
  articles: {
    label: '文章',
    listApi: '/api/admin/articles',
    fields: [
      { key: 'title', label: '标题', type: 'text' },
      { key: 'categoryId', label: '分类ID（1-8）', type: 'number' },
      { key: 'summary', label: '摘要', type: 'textarea' },
      { key: 'cover', label: '封面（如 images/ahri.jpg）', type: 'text' },
      { key: 'author', label: '作者', type: 'text' }
    ],
    titleKey: 'title',
    subKey: (lmj_row) => `${lmj_row.categoryName || ''} · ${lmj_row.author || ''} · ${lmj_row.views || 0} 阅读 · ${lmj_row.likes || 0} 赞`
  },
  categories: {
    label: '分类',
    listApi: '/api/admin/categories',
    fields: [
      { key: 'name', label: '分类名称', type: 'text' },
      { key: 'slug', label: '英文标识', type: 'text' },
      { key: 'sort', label: '排序', type: 'number' }
    ],
    titleKey: 'name',
    subKey: (lmj_row) => `${lmj_row.slug || ''} · 排序 ${lmj_row.sort ?? ''}`
  },
  users: {
    label: '用户',
    listApi: '/api/admin/users',
    fields: [
      { key: 'username', label: '用户名', type: 'text' },
      { key: 'email', label: '邮箱', type: 'text' },
      { key: 'password', label: '密码（留空不改）', type: 'text' },
      { key: 'avatar', label: '头像（如 images/ahri.jpg）', type: 'text' },
      { key: 'role', label: '角色（admin/user）', type: 'text' }
    ],
    titleKey: 'username',
    subKey: (lmj_row) => `${lmj_row.email || ''} · ${lmj_row.role || 'user'}`
  }
};

// 函数功能：管理员鉴权守卫，未登录或非管理员时跳转登录页
function lmj_adminGuard() {
  const lmj_user = lmj_getUser();
  if (!lmj_user) {
    lmj_toast('请先登录管理员账号');
    setTimeout(() => {
      location.href = 'login.html?role=admin';
    }, 900);
    return false;
  }
  if (lmj_user.role !== 'admin') {
    lmj_toast('仅管理员可访问后台');
    setTimeout(() => {
      location.href = 'index.html';
    }, 900);
    return false;
  }
  return true;
}

// 函数功能：加载统计总览并渲染四张指标卡
async function lmj_loadAdminStats() {
  try {
    const lmj_s = await lmj_api('/api/admin/stats/overview');
    document.getElementById('lmj_stat_cards').innerHTML = `
      <div class="lmj_stat_card is_a"><p>文章总数</p><strong>${lmj_s.totals.articles}</strong></div>
      <div class="lmj_stat_card is_b"><p>用户总数</p><strong>${lmj_s.totals.users}</strong></div>
      <div class="lmj_stat_card is_c"><p>收藏总数</p><strong>${lmj_s.totals.favorites}</strong></div>
      <div class="lmj_stat_card"><p>累计阅读</p><strong>${lmj_formatNumber(lmj_s.totals.views)}</strong></div>
    `;
    lmj_drawAdminBarChart(lmj_s.categoryDist || []);
    lmj_drawAdminLineChart(lmj_s.weekTrend || []);
  } catch (lmj_error) {
    lmj_toast('统计加载失败：' + lmj_error.message);
  }
}

// 函数功能：绘制分类文章数柱状图（Canvas，真实接口数据）
function lmj_drawAdminBarChart(lmj_categories) {
  const lmj_canvas = document.getElementById('lmj_chart_bar');
  const lmj_ctx = lmj_canvas.getContext('2d');
  lmj_ctx.clearRect(0, 0, 360, 300);
  const lmj_max = Math.max(1, ...lmj_categories.map((lmj_c) => lmj_c.total));
  const lmj_barW = 360 / lmj_categories.length;
  let lmj_t = 0;

  // 函数功能：柱状图动画帧
  function lmj_frame() {
    lmj_t += 0.07;
    const lmj_ratio = lmj_t >= 1 ? 1 : 1 - Math.pow(1 - lmj_t, 3);
    lmj_ctx.clearRect(0, 0, 360, 300);
    lmj_categories.forEach((lmj_c, lmj_i) => {
      const lmj_h = (lmj_c.total / lmj_max) * 200 * lmj_ratio;
      const lmj_x = lmj_i * lmj_barW + lmj_barW * 0.2;
      const lmj_grad = lmj_ctx.createLinearGradient(0, 260 - lmj_h, 0, 260);
      lmj_grad.addColorStop(0, '#2ee6c8');
      lmj_grad.addColorStop(1, 'rgba(46,230,200,.25)');
      lmj_ctx.fillStyle = lmj_grad;
      lmj_ctx.fillRect(lmj_x, 260 - lmj_h, lmj_barW * 0.6, lmj_h);
      lmj_ctx.fillStyle = '#8b939b';
      lmj_ctx.font = '10px sans-serif';
      lmj_ctx.textAlign = 'center';
      lmj_ctx.fillText(String(lmj_c.total), lmj_x + lmj_barW * 0.3, 250 - lmj_h);
      lmj_ctx.fillText(String(lmj_c.name).slice(0, 4), lmj_x + lmj_barW * 0.3, 278);
    });
    if (lmj_t < 1) {
      requestAnimationFrame(lmj_frame);
    }
  }
  lmj_frame();
}

// 函数功能：绘制近7日发文趋势折线图（Canvas，真实接口数据）
function lmj_drawAdminLineChart(lmj_trend) {
  const lmj_canvas = document.getElementById('lmj_chart_line');
  const lmj_ctx = lmj_canvas.getContext('2d');
  const lmj_max = Math.max(1, ...lmj_trend.map((lmj_t) => lmj_t.total));
  const lmj_stepX = 300 / Math.max(1, lmj_trend.length - 1);

  // 函数功能：坐标转换
  function lmj_xy(lmj_i, lmj_v) {
    return [30 + lmj_i * lmj_stepX, 250 - (lmj_v / lmj_max) * 190];
  }
  let lmj_t = 0;

  // 函数功能：折线图动画帧
  function lmj_frame() {
    lmj_t += 0.05;
    const lmj_ratio = lmj_t >= 1 ? 1 : 1 - Math.pow(1 - lmj_t, 3);
    lmj_ctx.clearRect(0, 0, 360, 300);
    lmj_ctx.beginPath();
    lmj_trend.forEach((lmj_p, lmj_i) => {
      const lmj_v = lmj_p.total * lmj_ratio;
      const lmj_xyPair = lmj_xy(lmj_i, lmj_v);
      if (lmj_i === 0) {
        lmj_ctx.moveTo(lmj_xyPair[0], lmj_xyPair[1]);
      } else {
        lmj_ctx.lineTo(lmj_xyPair[0], lmj_xyPair[1]);
      }
    });
    lmj_ctx.strokeStyle = '#4d8dff';
    lmj_ctx.lineWidth = 2.4;
    lmj_ctx.stroke();
    lmj_trend.forEach((lmj_p, lmj_i) => {
      const lmj_xyPair = lmj_xy(lmj_i, lmj_p.total * lmj_ratio);
      lmj_ctx.beginPath();
      lmj_ctx.arc(lmj_xyPair[0], lmj_xyPair[1], 3.4, 0, Math.PI * 2);
      lmj_ctx.fillStyle = '#2ee6c8';
      lmj_ctx.fill();
      lmj_ctx.fillStyle = '#5c646c';
      lmj_ctx.font = '9px sans-serif';
      lmj_ctx.textAlign = 'center';
      lmj_ctx.fillText(String(lmj_p.day).slice(5), lmj_xyPair[0], 274);
    });
    if (lmj_t < 1) {
      requestAnimationFrame(lmj_frame);
    }
  }
  lmj_frame();
}

// 函数功能：渲染三实体页签
function lmj_renderAdminTabs() {
  document.getElementById('lmj_admin_tabs').innerHTML = Object.entries(lmj_entityConfig).map(([lmj_key, lmj_cfg]) => `
    <button data-tab="${lmj_key}" class="${lmj_adminState.tab === lmj_key ? 'is_active' : ''}">${lmj_cfg.label}管理</button>
  `).join('');
}

// 函数功能：加载当前实体列表（带搜索与分页）
async function lmj_loadAdminList() {
  const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
  const lmj_box = document.getElementById('lmj_admin_list');
  lmj_box.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_params = new URLSearchParams({
      page: lmj_adminState.page,
      size: lmj_adminState.size
    });
    if (lmj_adminState.keyword) {
      lmj_params.set('kw', lmj_adminState.keyword);
    }
    const lmj_result = await lmj_api(lmj_cfg.listApi + '?' + lmj_params.toString());
    const lmj_rows = lmj_result.list || lmj_result.items || lmj_result.rows || [];
    const lmj_total = lmj_result.total ?? lmj_rows.length;
    const lmj_imgKey = lmj_adminState.tab === 'users' ? 'avatar' : (lmj_adminState.tab === 'articles' ? 'cover' : null);
    lmj_box.innerHTML = lmj_rows.map((lmj_row) => `
      <div class="lmj_admin_row" data-id="${lmj_row.id}">
        ${lmj_imgKey && lmj_row[lmj_imgKey] ? `<img src="${lmj_row[lmj_imgKey]}" alt="">` : `<span class="lmj_icon" style="width:36px;text-align:center;color:var(--lmj-accent);">&#xe60e;</span>`}
        <div class="lmj_admin_row_main">
          <strong>${lmj_row[lmj_cfg.titleKey]}</strong>
          <p>${lmj_cfg.subKey(lmj_row)}</p>
        </div>
        <div class="lmj_admin_ops">
          <button data-op="edit" title="编辑"><i class="lmj_icon">&#xe60c;</i></button>
          <button data-op="del" title="删除" class="is_del"><i class="lmj_icon">&#xe60d;</i></button>
        </div>
      </div>
    `).join('') || '<div class="lmj_empty">暂无数据</div>';
    lmj_bindImageFallback(lmj_box);
    lmj_renderAdminPagebar(lmj_total);
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">列表加载失败：' + lmj_error.message + '</div>';
    if (lmj_error.code === 401 || lmj_error.code === 403) {
      setTimeout(() => {
        location.href = 'login.html';
      }, 1200);
    }
  }
}

// 函数功能：渲染分页控件
function lmj_renderAdminPagebar(lmj_total) {
  const lmj_pages = Math.max(1, Math.ceil(lmj_total / lmj_adminState.size));
  document.getElementById('lmj_admin_pagebar').innerHTML = `
    <button id="lmj_page_prev" ${lmj_adminState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span>第 ${lmj_adminState.page} / ${lmj_pages} 页 · 共 ${lmj_total} 条</span>
    <button id="lmj_page_next" ${lmj_adminState.page >= lmj_pages ? 'disabled' : ''}>下一页</button>
  `;
  document.getElementById('lmj_page_prev').addEventListener('click', () => {
    if (lmj_adminState.page > 1) {
      lmj_adminState.page -= 1;
      lmj_loadAdminList();
    }
  });
  document.getElementById('lmj_page_next').addEventListener('click', () => {
    if (lmj_adminState.page < lmj_pages) {
      lmj_adminState.page += 1;
      lmj_loadAdminList();
    }
  });
}

// 函数功能：打开新增/编辑弹窗并生成表单字段
function lmj_openModal(lmj_row) {
  const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
  lmj_adminState.editingId = lmj_row ? lmj_row.id : null;
  document.getElementById('lmj_modal_title').textContent = (lmj_row ? '编辑' : '新增') + lmj_cfg.label;
  document.getElementById('lmj_modal_fields').innerHTML = lmj_cfg.fields.map((lmj_f) => {
    const lmj_value = lmj_row ? (lmj_row[lmj_f.key] ?? '') : '';
    if (lmj_f.type === 'textarea') {
      return `<div class="lmj_modal_field"><label>${lmj_f.label}</label><textarea data-key="${lmj_f.key}">${lmj_value}</textarea></div>`;
    }
    return `<div class="lmj_modal_field"><label>${lmj_f.label}</label><input data-key="${lmj_f.key}" type="${lmj_f.type}" value="${String(lmj_value).replace(/"/g, '&quot;')}"></div>`;
  }).join('');
  document.getElementById('lmj_modal_mask').classList.add('is_show');
}

// 函数功能：收集弹窗表单并提交新增或编辑
async function lmj_saveModal() {
  const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
  const lmj_payload = {};
  document.querySelectorAll('#lmj_modal_fields [data-key]').forEach((lmj_input) => {
    lmj_payload[lmj_input.dataset.key] = lmj_input.value;
  });
  try {
    if (lmj_adminState.editingId) {
      await lmj_api(`${lmj_cfg.listApi}/${lmj_adminState.editingId}`, {
        method: 'PUT',
        body: JSON.stringify(lmj_payload)
      });
      lmj_toast('保存成功');
    } else {
      await lmj_api(lmj_cfg.listApi, {
        method: 'POST',
        body: JSON.stringify(lmj_payload)
      });
      lmj_toast('新增成功');
    }
    document.getElementById('lmj_modal_mask').classList.remove('is_show');
    lmj_loadAdminList();
    lmj_loadAdminStats();
  } catch (lmj_error) {
    lmj_toast('保存失败：' + lmj_error.message);
  }
}

// 函数功能：删除当前行（带确认）
async function lmj_deleteRow(lmj_id) {
  const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
  if (!window.confirm('确认删除这条' + lmj_cfg.label + '吗？')) {
    return;
  }
  try {
    await lmj_api(`${lmj_cfg.listApi}/${lmj_id}`, { method: 'DELETE' });
    lmj_toast('删除成功');
    lmj_loadAdminList();
    lmj_loadAdminStats();
  } catch (lmj_error) {
    lmj_toast('删除失败：' + lmj_error.message);
  }
}

// 函数功能：绑定后台页签、搜索、新增、行操作与弹窗事件
function lmj_bindAdminEvents() {
  document.getElementById('lmj_admin_tabs').addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('button[data-tab]');
    if (!lmj_btn) {
      return;
    }
    lmj_adminState.tab = lmj_btn.dataset.tab;
    lmj_adminState.page = 1;
    lmj_adminState.keyword = '';
    document.getElementById('lmj_admin_search').value = '';
    lmj_renderAdminTabs();
    lmj_loadAdminList();
  });

  let lmj_adminSearchTimer = null;
  document.getElementById('lmj_admin_search').addEventListener('input', (lmj_e) => {
    clearTimeout(lmj_adminSearchTimer);
    lmj_adminSearchTimer = setTimeout(() => {
      lmj_adminState.keyword = lmj_e.target.value.trim();
      lmj_adminState.page = 1;
      lmj_loadAdminList();
    }, 400);
  });

  document.getElementById('lmj_admin_add').addEventListener('click', () => lmj_openModal(null));
  document.getElementById('lmj_modal_cancel').addEventListener('click', () => {
    document.getElementById('lmj_modal_mask').classList.remove('is_show');
  });
  document.getElementById('lmj_modal_save').addEventListener('click', lmj_saveModal);
  document.getElementById('lmj_modal_mask').addEventListener('click', (lmj_e) => {
    if (lmj_e.target.id === 'lmj_modal_mask') {
      document.getElementById('lmj_modal_mask').classList.remove('is_show');
    }
  });

  document.getElementById('lmj_admin_list').addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('button[data-op]');
    if (!lmj_btn) {
      return;
    }
    const lmj_rowNode = lmj_btn.closest('.lmj_admin_row');
    const lmj_id = Number(lmj_rowNode.dataset.id);
    if (lmj_btn.dataset.op === 'del') {
      lmj_deleteRow(lmj_id);
      return;
    }
    // 函数功能：编辑时先用列表当前数据填充弹窗
    const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
    const lmj_titleNode = lmj_rowNode.querySelector('strong');
    const lmj_subNode = lmj_rowNode.querySelector('p');
    const lmj_fake = { id: lmj_id };
    lmj_cfg.fields.forEach((lmj_f) => {
      lmj_fake[lmj_f.key] = '';
    });
    if (lmj_adminState.tab === 'articles') {
      lmj_fake.title = lmj_titleNode.textContent;
    } else if (lmj_adminState.tab === 'categories') {
      lmj_fake.name = lmj_titleNode.textContent;
    } else {
      lmj_fake.username = lmj_titleNode.textContent;
    }
    lmj_fake.lmj_sub_text_cache = lmj_subNode.textContent;
    lmj_openModalFromServer(lmj_id);
  });
}

// 函数功能：编辑前从服务端取完整数据填充弹窗
async function lmj_openModalFromServer(lmj_id) {
  const lmj_cfg = lmj_entityConfig[lmj_adminState.tab];
  try {
    const lmj_params = new URLSearchParams({ page: 1, size: 50 });
    const lmj_result = await lmj_api(lmj_cfg.listApi + '?' + lmj_params.toString());
    const lmj_rows = lmj_result.list || lmj_result.items || lmj_result.rows || [];
    const lmj_row = lmj_rows.find((lmj_r) => Number(lmj_r.id) === lmj_id) || { id: lmj_id };
    lmj_openModal(lmj_row);
  } catch (lmj_error) {
    lmj_openModal({ id: lmj_id });
  }
}

// 函数功能：后台页入口初始化
function lmj_initAdminPage() {
  if (!lmj_adminGuard()) {
    return;
  }
  const lmj_exit = document.getElementById('lmj_admin_exit');
  if (lmj_exit) {
    lmj_exit.addEventListener('click', (lmj_e) => {
      lmj_e.preventDefault();
      lmj_logout(true);
      location.href = 'login.html?role=admin';
    });
  }
  lmj_renderRolebar('<i class="lmj_icon">&#xe605;</i>');
  lmj_renderAdminTabs();
  lmj_bindAdminEvents();
  lmj_loadAdminStats();
  lmj_loadAdminList();
}

document.addEventListener('DOMContentLoaded', lmj_initAdminPage);
