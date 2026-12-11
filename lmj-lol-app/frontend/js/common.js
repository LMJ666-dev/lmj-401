/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能：掌上英雄联盟 1:1 复刻 — 全站共用脚本（接口封装 / 顶栏底栏注入 / 登录态 / 轻提示）
*/

const LMJ_API_BASE = 'http://127.0.0.1:8401';

// 函数功能：统一封装 fetch 请求，解析统一 JSON 响应结构并抛出业务错误
async function lmj_api(lmj_path, lmj_options = {}) {
  const lmj_headers = { 'Content-Type': 'application/json', ...(lmj_options.headers || {}) };
  const lmj_token = localStorage.getItem('lmj_token');
  if (lmj_token) {
    lmj_headers.Authorization = 'Bearer ' + lmj_token;
  }
  try {
    const lmj_res = await fetch(LMJ_API_BASE + lmj_path, { ...lmj_options, headers: lmj_headers });
    const lmj_json = await lmj_res.json();
    if (!lmj_res.ok || lmj_json.code !== 0) {
      const lmj_error = new Error(lmj_json.msg || ('请求失败：' + lmj_res.status));
      lmj_error.code = lmj_json.code;
      throw lmj_error;
    }
    return lmj_json.data;
  } catch (lmj_error) {
    // 函数功能：后端不可达（如 GitHub Pages 静态预览）时改用内置静态数据渲染
    const lmj_fallback = lmj_readFallback(lmj_path, lmj_options);
    if (lmj_fallback !== undefined) {
      return lmj_fallback;
    }
    throw lmj_error;
  }
}

// 函数功能：从 fallback-data.js 的内置数据中匹配接口并返回兜底结果
function lmj_readFallback(lmj_path, lmj_options = {}) {
  const lmj_db = window.LMJ_FALLBACK;
  if (!lmj_db) {
    return undefined;
  }
  if ((lmj_options.method || 'GET').toUpperCase() !== 'GET') {
    if (lmj_path === '/api/ai/chat') {
      return {
        reply: '当前是 GitHub Pages 静态预览，AI 对话需在本地启动 backend 服务（端口 8401）后使用。你可以先浏览发现、国服榜、电竞、好友、商城与我的等页面。',
        fallback: true
      };
    }
    return undefined;
  }
  const lmj_cut = lmj_path.indexOf('?');
  const lmj_route = lmj_cut === -1 ? lmj_path : lmj_path.slice(0, lmj_cut);
  const lmj_params = new URLSearchParams(lmj_cut === -1 ? '' : lmj_path.slice(lmj_cut + 1));
  if (lmj_route === '/api/banners') { return lmj_db.banners; }
  if (lmj_route === '/api/matches') { return lmj_db.matches; }
  if (lmj_route === '/api/messages/list') { return lmj_db.messages; }
  if (lmj_route === '/api/friends/list') { return lmj_db.friends; }
  if (lmj_route === '/api/categories/list') { return lmj_db.categories; }
  if (lmj_route === '/api/news') { return lmj_db.news; }
  if (lmj_route === '/api/gallery') { return lmj_db.gallery; }
  if (lmj_route === '/api/site/overview') { return lmj_db.overview; }
  if (lmj_route === '/api/articles/recommend') { return lmj_db.recommend; }
  if (lmj_route === '/api/runes/rank') {
    return lmj_db.runes[lmj_params.get('tier') || '综合'] || lmj_db.runes['综合'];
  }
  if (lmj_route === '/api/esports/list') {
    const lmj_type = lmj_params.get('type');
    return lmj_type ? lmj_db.esports.filter((lmj_i) => lmj_i.type === lmj_type) : lmj_db.esports;
  }
  if (lmj_route === '/api/shop/list') {
    const lmj_category = lmj_params.get('category');
    return lmj_category ? lmj_db.shop.filter((lmj_i) => lmj_i.category === lmj_category) : lmj_db.shop;
  }
  if (lmj_route === '/api/profile/dynamics') {
    const lmj_type = lmj_params.get('type');
    return lmj_type ? lmj_db.dynamics.filter((lmj_i) => lmj_i.type === lmj_type) : lmj_db.dynamics;
  }
  if (lmj_route === '/api/profile/data') {
    return lmj_db.profileData[lmj_params.get('key')] || null;
  }
  if (lmj_route === '/api/articles/detail') {
    const lmj_id = Number(lmj_params.get('id'));
    return lmj_db.articles.find((lmj_a) => lmj_a.id === lmj_id) || null;
  }
  if (lmj_route === '/api/articles/list') {
    const lmj_page = Number(lmj_params.get('page')) || 1;
    const lmj_size = Number(lmj_params.get('size')) || 6;
    const lmj_start = (lmj_page - 1) * lmj_size;
    return {
      total: lmj_db.articles.length,
      page: lmj_page,
      size: lmj_size,
      list: lmj_db.articles.slice(lmj_start, lmj_start + lmj_size)
    };
  }
  if (lmj_route === '/api/articles/search') {
    const lmj_keyword = (lmj_params.get('keyword') || '').toLowerCase();
    const lmj_size = Number(lmj_params.get('size')) || 12;
    const lmj_list = lmj_db.articles.filter((lmj_a) => (
      (lmj_a.title + lmj_a.summary + lmj_a.author + lmj_a.categoryName).toLowerCase().indexOf(lmj_keyword) > -1
    )).slice(0, lmj_size);
    return { total: lmj_list.length, page: 1, size: lmj_size, list: lmj_list };
  }
  return undefined;
}

// 函数功能：读取页面 URL 查询参数
function lmj_query(lmj_key) {
  return new URLSearchParams(location.search).get(lmj_key);
}

// 函数功能：显示底部轻提示，2 秒后自动隐藏
let lmj_toastTimer = null;
function lmj_toast(lmj_text) {
  let lmj_node = document.querySelector('.lmj_toast');
  if (!lmj_node) {
    lmj_node = document.createElement('div');
    lmj_node.className = 'lmj_toast';
    document.body.appendChild(lmj_node);
  }
  lmj_node.textContent = lmj_text;
  requestAnimationFrame(() => lmj_node.classList.add('is_show'));
  clearTimeout(lmj_toastTimer);
  lmj_toastTimer = setTimeout(() => lmj_node.classList.remove('is_show'), 2000);
}

// 函数功能：图片加载失败时替换为渐变占位，避免破图
function lmj_bindImageFallback(lmj_root = document) {
  lmj_root.querySelectorAll('img').forEach((lmj_img) => {
    if (lmj_img.dataset.lmj_fallback) {
      return;
    }
    lmj_img.dataset.lmj_fallback = '1';
    lmj_img.addEventListener('error', () => {
      lmj_img.style.display = 'none';
      const lmj_parent = lmj_img.parentElement;
      if (lmj_parent) {
        lmj_parent.style.background = 'linear-gradient(135deg, #1c2430, #131a22)';
      }
    }, { once: true });
  });
}

// 函数功能：获取当前登录用户信息（无登录态返回 null）
function lmj_getUser() {
  try {
    return JSON.parse(localStorage.getItem('lmj_user') || 'null');
  } catch (lmj_error) {
    return null;
  }
}

// 函数功能：退出登录并清理本地保存的 token 与用户信息
function lmj_logout(lmj_silent = false) {
  localStorage.removeItem('lmj_token');
  localStorage.removeItem('lmj_user');
  fetch(LMJ_API_BASE + '/api/user/logout', { method: 'POST' }).catch(() => {});
  if (!lmj_silent) {
    lmj_toast('已退出登录');
  }
}

// 函数功能：注入发现板块顶部导航（发现/国服榜/电竞 + AI 搜索）
function lmj_renderTopbar(lmj_active) {
  const lmj_bar = document.getElementById('lmj_topbar');
  if (!lmj_bar) {
    return;
  }
  const lmj_tabs = [
    { key: 'discover', label: '发现', href: 'index.html' },
    { key: 'rank', label: '国服榜', href: 'rank.html' },
    { key: 'esports', label: '电竞', href: 'esports.html' }
  ];
  lmj_bar.innerHTML = `
    <a id="lmj_homeLink" href="index.html" title="返回首页"><img class="lmj_topbar_logo" src="images/logo.png" alt="LOL"></a>
    <span class="lmj_topbar_switch lmj_icon">&#xe608;</span>
    <nav class="lmj_topbar_tabs">
      ${lmj_tabs.map((lmj_t) => `
        <a class="lmj_topbar_tab ${lmj_active === lmj_t.key ? 'is_active' : ''}" href="${lmj_t.href}">${lmj_t.label}</a>
      `).join('')}
    </nav>
    <a class="lmj_ai_search" href="ai.html"><img class="lmj_ai_avatar" src="images/avatar-me.jpg" alt="AI">AI搜索</a>
  `;
}

// 函数功能：注入好友板块顶部导航（消息/好友/搭子 + AI 搜索）
function lmj_renderFriendTopbar(lmj_active) {
  const lmj_bar = document.getElementById('lmj_topbar');
  if (!lmj_bar) {
    return;
  }
  const lmj_tabs = [
    { key: 'message', label: '消息', href: 'message.html', badge: '99+' },
    { key: 'friends', label: '好友', href: 'friends.html' },
    { key: 'mate', label: '搭子', href: 'mate.html' }
  ];
  lmj_bar.innerHTML = `
    <a id="lmj_homeLink" href="index.html" title="返回首页"><img class="lmj_topbar_logo" src="images/logo.png" alt="LOL"></a>
    <nav class="lmj_topbar_tabs">
      ${lmj_tabs.map((lmj_t) => `
        <a class="lmj_topbar_tab ${lmj_active === lmj_t.key ? 'is_active' : ''}" href="${lmj_t.href}">
          ${lmj_t.label}${lmj_t.badge ? `<i class="lmj_topbar_badge">${lmj_t.badge}</i>` : ''}
        </a>
      `).join('')}
    </nav>
    <a class="lmj_ai_search" href="ai.html"><img class="lmj_ai_avatar" src="images/avatar-me.jpg" alt="AI">AI搜索</a>
  `;
}

// 函数功能：注入底部五宫格导航（首页/好友/发布/商城/我的）
function lmj_renderTabbar(lmj_active) {
  const lmj_bar = document.getElementById('lmj_tabbar');
  if (!lmj_bar) {
    return;
  }
  const lmj_v_icon = '<svg viewBox="0 0 24 24"><path d="M4 5l8 12L20 5l-2.2-1.4L12 12 6.2 3.6z"/></svg>';
  const lmj_bag_icon = '<svg viewBox="0 0 24 24"><path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z"/></svg>';
  lmj_bar.innerHTML = `
    <a data-nav="home" href="index.html" class="${lmj_active === 'home' ? 'is_active' : ''}">
      ${lmj_v_icon}<span>首页</span>
    </a>
    <a data-nav="friends" href="message.html" class="${lmj_active === 'friends' ? 'is_active' : ''}">
      <i class="lmj_icon">&#xe607;</i><span>好友</span><b class="lmj_tabbar_badge">99+</b>
    </a>
    <button type="button" class="lmj_tabbar_center" aria-label="发布"><i class="lmj_icon">&#xe60a;</i></button>
    <a data-nav="shop" href="shop.html" class="${lmj_active === 'shop' ? 'is_active' : ''}">
      ${lmj_bag_icon}<span>商城</span>
    </a>
    <a data-nav="profile" href="profile.html" class="${lmj_active === 'profile' ? 'is_active' : ''}">
      <i class="lmj_icon">&#xe603;</i><span>我的</span>
    </a>
  `;
  lmj_bar.querySelector('.lmj_tabbar_center').addEventListener('click', lmj_openPublish);
}

// 函数功能：注入我的板块角色条顶栏（服务器 + 角色名）
function lmj_renderRolebar(lmj_extraIcons = '') {
  const lmj_bar = document.getElementById('lmj_rolebar');
  if (!lmj_bar) {
    return;
  }
  lmj_bar.innerHTML = `
    <a id="lmj_homeLink" href="index.html" title="返回首页"><img class="lmj_topbar_logo" src="images/logo.png" alt="LOL"></a>
    <span class="lmj_rolebar_server">德玛西亚 网通 <strong>HANBOGEBOKI#74716</strong></span>
    <span class="lmj_rolebar_icons">${lmj_extraIcons || '<i class="lmj_icon">&#xe608;</i>'}</span>
  `;
}

// 函数功能：注入个人中心五页共用页签（动态/战绩/能力/时刻/资产）
function lmj_renderProfileTabs(lmj_active) {
  const lmj_node = document.getElementById('lmj_profile_tabs');
  if (!lmj_node) {
    return;
  }
  const lmj_tabs = [
    { key: 'dynamics', label: '动态', href: 'profile.html' },
    { key: 'stats', label: '战绩', href: 'stats.html' },
    { key: 'ability', label: '能力', href: 'ability.html' },
    { key: 'moments', label: '时刻', href: 'moments.html' },
    { key: 'assets', label: '资产', href: 'assets.html' }
  ];
  lmj_node.innerHTML = lmj_tabs.map((lmj_t) => `
    <a href="${lmj_t.href}" class="${lmj_active === lmj_t.key ? 'is_active' : ''}">${lmj_t.label}</a>
  `).join('');
}

// 函数功能：渲染我的页大头部（背景 + 头像 + 昵称 + 关注粉丝 + 标签）
function lmj_renderProfileHead(lmj_targetId = 'lmj_profile_head') {
  const lmj_node = document.getElementById(lmj_targetId);
  if (!lmj_node) {
    return;
  }
  const lmj_user = lmj_getUser();
  const lmj_name = lmj_user ? '梁铭巨' : '点击登录';
  lmj_node.innerHTML = `
    <img class="lmj_profile_bg" src="images/lmj_profile_bg.jpg" alt="背景">
    <i class="lmj_profile_mask"></i>
    <span class="lmj_profile_more">···</span>
    <div class="lmj_profile_info">
      <div class="lmj_profile_line1">
        ${lmj_user
          ? '<img class="lmj_profile_avatar" src="images/lmj_avatar_liangmingju.jpg" alt="头像">'
          : '<span class="lmj_profile_avatar is_empty" aria-hidden="true"></span>'}
        <div class="lmj_profile_stats">
          <span><b>0</b>关注</span>
          <span><b>3</b>粉丝</span>
          <span><b>0</b>获赞</span>
        </div>
        ${lmj_user
          ? '<button type="button" class="lmj_profile_auth" id="lmj_profile_auth">退出登录</button>'
          : '<a class="lmj_profile_auth" href="login.html">登录 / 注册</a>'}
      </div>
      <div class="lmj_profile_name">
        ${lmj_name}
        <i class="lmj_profile_badge">V</i>
        <i class="lmj_profile_badge is_blue">认</i>
      </div>
      <p class="lmj_profile_id">ID: 045381348&nbsp;&nbsp;IP: 辽宁</p>
      <div class="lmj_profile_tags">
        <span class="lmj_profile_tag is_accent">LOL</span>
        <span class="lmj_profile_tag is_gold">金铲铲</span>
        <span class="lmj_profile_tag is_accent">LOLM</span>
        <span class="lmj_profile_tag is_purple">HI+</span>
      </div>
    </div>
  `;
  const lmj_logoutBtn = document.getElementById('lmj_profile_auth');
  if (lmj_logoutBtn) {
    lmj_logoutBtn.addEventListener('click', () => {
      lmj_logout();
      location.href = 'login.html';
    });
  }
  lmj_bindImageFallback(lmj_node);
}

// 函数功能：格式化千位以上数字为逗号分隔
function lmj_formatNumber(lmj_value) {
  return Number(lmj_value || 0).toLocaleString('en-US');
}

// 函数功能：注入发帖功能弹层结构（发视频 / 发帖子 / 发组队 / 云顶阵容 / 铲铲阵容 / 发评分）
function lmj_buildPublishPanel() {
  if (document.getElementById('lmj_publish')) {
    return;
  }
  const lmj_icons = {
    video: '<svg viewBox="0 0 48 48" fill="none" stroke="#0f3b34" stroke-width="2.6" stroke-linejoin="round"><rect x="8" y="14" width="22" height="20" rx="4"/><path d="M30 21.5l9-5.5v16l-9-5.5z"/></svg>',
    post: '<svg viewBox="0 0 48 48" fill="none" stroke="#5a3d05" stroke-width="2.6"><rect x="10" y="10" width="28" height="28" rx="4"/><path d="M10 18h28M10 30h28M18 10v28M30 10v28"/></svg>',
    team: '<svg viewBox="0 0 48 48" fill="none" stroke="#4d8dff" stroke-width="3.4" stroke-linecap="round"><path d="M14 12l20 24M34 12L14 36"/></svg>',
    tft: '<svg viewBox="0 0 48 48" fill="none" stroke="#9b6bff" stroke-width="3.2" stroke-linecap="round"><path d="M12 12h24M24 12v26M16 38h16"/></svg>',
    shovel: '<svg viewBox="0 0 48 48" fill="none"><path d="M27 8l4 22" stroke="#f08a3c" stroke-width="3.4" stroke-linecap="round"/><path d="M20 30h12l-6 13z" fill="#f08a3c"/></svg>',
    rate: '<svg viewBox="0 0 48 48" fill="#2ee6c8"><path d="M24 7l5.2 11.4L42 20l-9.2 8.7L35 41l-11-5.9L13 41l2.2-12.3L6 20l12.8-1.6z"/></svg>'
  };
  const lmj_rows = [
    { key: 'team', action: '发组队', desc: '开黑队友火速集结' },
    { key: 'tft', action: '云顶阵容', desc: '分享你的独家阵容' },
    { key: 'shovel', action: '铲铲阵容', desc: '分享你的独家阵容' },
    { key: 'rate', action: '发评分', desc: '趣评一切 亮出态度' }
  ];
  document.body.insertAdjacentHTML('beforeend', `
    <div id="lmj_publish" class="lmj_publish">
      <div class="lmj_publish_sheet">
        <div class="lmj_publish_top">
          <button type="button" class="lmj_publish_card is_video" data-lmj-publish="发视频" aria-label="发视频">
            <span class="lmj_publish_card_txt"><strong>发视频</strong><em>发个视频 记录精彩</em></span>
            <span class="lmj_publish_card_icon">${lmj_icons.video}</span>
          </button>
          <button type="button" class="lmj_publish_card is_post" data-lmj-publish="发帖子" aria-label="发帖子">
            <span class="lmj_publish_card_txt"><strong>发帖子</strong><em>轻松发帖 交流无限</em></span>
            <span class="lmj_publish_card_icon">${lmj_icons.post}</span>
          </button>
        </div>
        <ul class="lmj_publish_list">
          ${lmj_rows.map((lmj_r) => `
            <li>
              <button type="button" data-lmj-publish="${lmj_r.action}" aria-label="${lmj_r.action}">
                <span><strong>${lmj_r.action}</strong><em>${lmj_r.desc}</em></span>
                <span class="lmj_publish_list_icon">${lmj_icons[lmj_r.key]}</span>
              </button>
            </li>
          `).join('')}
        </ul>
      </div>
      <button type="button" class="lmj_publish_close" data-lmj-publish="关闭">&#10005;</button>
    </div>
  `);
}

// 函数功能：绑定发帖弹层的点击与键盘交互（遮罩关闭 / 选择发布类型 / Esc 关闭）
function lmj_bindPublishPanel() {
  const lmj_panel = document.getElementById('lmj_publish');
  if (!lmj_panel || lmj_panel.dataset.lmj_bound) {
    return;
  }
  lmj_panel.dataset.lmj_bound = '1';
  lmj_panel.addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('[data-lmj-publish]');
    if (!lmj_btn || lmj_btn.dataset.lmjPublish === '关闭') {
      lmj_closePublish();
      return;
    }
    lmj_closePublish();
    lmj_toast('已选择「' + lmj_btn.dataset.lmjPublish + '」');
  });
  document.addEventListener('keydown', (lmj_e) => {
    if (lmj_e.key === 'Escape') {
      lmj_closePublish();
    }
  });
}

// 函数功能：打开发帖功能弹层
function lmj_openPublish() {
  lmj_buildPublishPanel();
  lmj_bindPublishPanel();
  document.getElementById('lmj_publish').classList.add('is_open');
}

// 函数功能：关闭发帖功能弹层
function lmj_closePublish() {
  const lmj_panel = document.getElementById('lmj_publish');
  if (lmj_panel) {
    lmj_panel.classList.remove('is_open');
  }
}

// 函数功能：页面加载完成后统一绑定图片兜底
document.addEventListener('DOMContentLoaded', () => {
  lmj_bindImageFallback(document);
  lmj_guardAppRole();
});

// 函数功能：App 页面角色守卫，管理员账号不允许浏览前台页面
function lmj_guardAppRole() {
  const lmj_page = location.pathname.split('/').pop() || 'index.html';
  if (['login.html', 'register.html', 'admin.html', 'database.html'].indexOf(lmj_page) > -1) {
    return;
  }
  const lmj_user = lmj_getUser();
  if (lmj_user && lmj_user.role === 'admin') {
    lmj_toast('管理员账号仅可访问数据后台');
    setTimeout(() => {
      location.replace('admin.html');
    }, 700);
  }
}
