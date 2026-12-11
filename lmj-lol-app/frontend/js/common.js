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
  const lmj_res = await fetch(LMJ_API_BASE + lmj_path, { ...lmj_options, headers: lmj_headers });
  const lmj_json = await lmj_res.json();
  if (!lmj_res.ok || lmj_json.code !== 0) {
    const lmj_error = new Error(lmj_json.msg || ('请求失败：' + lmj_res.status));
    lmj_error.code = lmj_json.code;
    throw lmj_error;
  }
  return lmj_json.data;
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
    <span class="lmj_tabbar_center"><i class="lmj_icon">&#xe60a;</i></span>
    <a data-nav="shop" href="shop.html" class="${lmj_active === 'shop' ? 'is_active' : ''}">
      ${lmj_bag_icon}<span>商城</span>
    </a>
    <a data-nav="profile" href="profile.html" class="${lmj_active === 'profile' ? 'is_active' : ''}">
      <i class="lmj_icon">&#xe603;</i><span>我的</span>
    </a>
  `;
  lmj_bar.querySelector('.lmj_tabbar_center').addEventListener('click', () => {
    lmj_toast('发帖、晒时刻功能开发中，敬请期待');
  });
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
  const lmj_name = lmj_user ? lmj_user.username : '拼多多专业助力';
  lmj_node.innerHTML = `
    <img class="lmj_profile_bg" src="images/lmj_profile_bg.jpg" alt="背景">
    <i class="lmj_profile_mask"></i>
    <span class="lmj_profile_more">···</span>
    <div class="lmj_profile_info">
      <div class="lmj_profile_line1">
        <img class="lmj_profile_avatar" src="images/lmj_avatar_me.jpg" alt="头像">
        <div class="lmj_profile_stats">
          <span><b>0</b>关注</span>
          <span><b>3</b>粉丝</span>
          <span><b>0</b>获赞</span>
        </div>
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
  lmj_bindImageFallback(lmj_node);
}

// 函数功能：格式化千位以上数字为逗号分隔
function lmj_formatNumber(lmj_value) {
  return Number(lmj_value || 0).toLocaleString('en-US');
}

// 函数功能：页面加载完成后统一绑定图片兜底
document.addEventListener('DOMContentLoaded', () => {
  lmj_bindImageFallback(document);
});
