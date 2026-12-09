/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：全站请求、登录态、格式化与安全渲染公共层
*/
'use strict';

var lmj_tokenKey = 'lmj_fullstack_token';
var lmj_userKey = 'lmj_fullstack_user';

// 函数功能：读取本地保存的登录令牌
function lmj_getToken() {
  return localStorage.getItem(lmj_tokenKey) || '';
}

// 函数功能：读取本地缓存的用户资料
function lmj_getUser() {
  try {
    return JSON.parse(localStorage.getItem(lmj_userKey) || 'null');
  } catch (lmj_error) {
    return null;
  }
}

// 函数功能：保存登录令牌和用户资料以维持刷新后的登录状态
function lmj_saveSession(lmj_token, lmj_user) {
  localStorage.setItem(lmj_tokenKey, lmj_token);
  localStorage.setItem(lmj_userKey, JSON.stringify(lmj_user || {}));
}

// 函数功能：清除本地登录状态
function lmj_clearSession() {
  localStorage.removeItem(lmj_tokenKey);
  localStorage.removeItem(lmj_userKey);
}

// 函数功能：统一请求后端接口、附加令牌并输出响应日志；失败时自动 fallback 到内置 mock 数据
async function lmj_request(lmj_path, lmj_options) {
  var lmj_opts = lmj_options || {};
  var lmj_method = (lmj_opts.method || 'GET').toUpperCase();
  var lmj_headers = Object.assign({ 'Content-Type': 'application/json' }, lmj_opts.headers || {});
  var lmj_token = lmj_getToken();
  if (lmj_token) lmj_headers.Authorization = 'Bearer ' + lmj_token;
  try {
    var lmj_response = await fetch(lmj_path, {
      method: lmj_method,
      headers: lmj_headers,
      body: lmj_opts.body ? JSON.stringify(lmj_opts.body) : undefined
    });
    var lmj_payload = await lmj_response.json();
    console.log('[LMJ API]', lmj_method, lmj_path, lmj_payload);
    if (lmj_payload.code === 401) lmj_clearSession();
    return lmj_payload;
  } catch (lmj_error) {
    // 后端不可用时自动 fallback 到内置 mock 数据，GitHub Pages / file:// 下全靠这个
    console.warn('[LMJ API] 后端不可用，使用离线 mock 数据', lmj_path);
    if (typeof LMJ_MOCK !== 'undefined' && LMJ_MOCK && LMJ_MOCK.route) {
      var lmj_bodyObj = null;
      try { lmj_bodyObj = lmj_opts.body ? (typeof lmj_opts.body === 'string' ? JSON.parse(lmj_opts.body) : lmj_opts.body) : null; } catch (e) { lmj_bodyObj = null; }
      return LMJ_MOCK.route(lmj_path, lmj_method, lmj_bodyObj);
    }
    return { code: -1, msg: '无法连接服务，请确认 start.bat 已启动', data: null };
  }
}

// 函数功能：按 id 获取页面元素
function lmj_byId(lmj_id) {
  return document.getElementById(lmj_id);
}

// 函数功能：转义动态文本，防止用户内容被当作 HTML 执行
function lmj_escape(lmj_value) {
  return String(lmj_value == null ? '' : lmj_value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 函数功能：读取地址栏中的指定查询参数
function lmj_query(lmj_name) {
  return new URLSearchParams(location.search).get(lmj_name) || '';
}

// 函数功能：将大数字转换为易读的万级计数
function lmj_formatNumber(lmj_value) {
  var lmj_number = Number(lmj_value) || 0;
  if (lmj_number >= 10000) return (lmj_number / 10000).toFixed(1).replace('.0', '') + ' 万';
  return String(lmj_number);
}

// 函数功能：把数据库时间格式化为中文日期
function lmj_formatDate(lmj_value, lmj_withTime) {
  if (!lmj_value) return '';
  var lmj_date = new Date(String(lmj_value).replace(' ', 'T'));
  if (Number.isNaN(lmj_date.getTime())) return String(lmj_value);
  var lmj_options = lmj_withTime
    ? { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }
    : { year: 'numeric', month: '2-digit', day: '2-digit' };
  return new Intl.DateTimeFormat('zh-CN', lmj_options).format(lmj_date).replace(/\//g, '.');
}

// 函数功能：生成带刷新间隔的输入防抖函数
function lmj_debounce(lmj_fn, lmj_delay) {
  var lmj_timer = null;
  return function () {
    var lmj_args = arguments;
    var lmj_context = this;
    clearTimeout(lmj_timer);
    lmj_timer = setTimeout(function () {
      lmj_fn.apply(lmj_context, lmj_args);
    }, lmj_delay || 350);
  };
}

// 函数功能：显示全站统一的操作反馈消息
function lmj_toast(lmj_message, lmj_type) {
  var lmj_box = lmj_byId('lmj_toast');
  if (!lmj_box) return;
  lmj_box.textContent = lmj_message;
  lmj_box.className = 'lmj_toast lmj_is_show ' + (lmj_type === 'error' ? 'lmj_is_error' : 'lmj_is_success');
  clearTimeout(lmj_box.lmj_timer);
  lmj_box.lmj_timer = setTimeout(function () {
    lmj_box.classList.remove('lmj_is_show');
  }, 2400);
}

// 函数功能：要求用户登录并携带当前地址作为回跳目标
function lmj_requireLogin() {
  if (lmj_getToken()) return true;
  var lmj_target = encodeURIComponent(location.pathname.split('/').pop() + location.search);
  lmj_toast('请先登录后继续', 'error');
  setTimeout(function () { location.href = 'login.html?redirect=' + lmj_target; }, 500);
  return false;
}

// 函数功能：为加载失败的图片替换为带文字的渐变占位
function lmj_bindImageFallback() {
  document.addEventListener('error', function (lmj_event) {
    var lmj_image = lmj_event.target;
    if (!lmj_image || lmj_image.tagName !== 'IMG') return;
    var lmj_parent = lmj_image.parentElement;
    if (lmj_parent) {
      lmj_parent.classList.add('lmj_image_fallback');
      lmj_parent.setAttribute('data-fallback', lmj_image.alt || '峡谷图像');
    }
    lmj_image.remove();
  }, true);
}

// 函数功能：生成可复用的文章编辑卡片
function lmj_articleCard(lmj_item) {
  return '<a class="lmj_story_card" href="detail.html?id=' + Number(lmj_item.id) + '">' +
    '<div class="lmj_story_media"><img src="' + lmj_escape(lmj_item.cover) + '" alt="' + lmj_escape(lmj_item.title) + '" loading="lazy">' +
    '<span class="lmj_story_category">' + lmj_escape(lmj_item.categoryName || '峡谷资讯') + '</span></div>' +
    '<div class="lmj_story_body"><h3>' + lmj_escape(lmj_item.title) + '</h3>' +
    '<p>' + lmj_escape(lmj_item.summary) + '</p>' +
    '<div class="lmj_story_meta"><span>' + lmj_escape(lmj_item.author) + '</span><span>' + lmj_formatNumber(lmj_item.views) + ' 阅读</span></div></div></a>';
}

// 函数功能：生成适合列表页和搜索页的横向文章条目
function lmj_articleRow(lmj_item) {
  return '<a class="lmj_article_row" href="detail.html?id=' + Number(lmj_item.id) + '">' +
    '<div class="lmj_article_thumb"><img src="' + lmj_escape(lmj_item.cover) + '" alt="' + lmj_escape(lmj_item.title) + '" loading="lazy"></div>' +
    '<div class="lmj_article_copy"><div class="lmj_article_kicker">' + lmj_escape(lmj_item.categoryName || '峡谷资讯') + ' · ' + lmj_formatDate(lmj_item.createdAt) + '</div>' +
    '<h3>' + lmj_escape(lmj_item.title) + '</h3><p>' + lmj_escape(lmj_item.summary) + '</p>' +
    '<div class="lmj_story_meta"><span>' + lmj_escape(lmj_item.author) + '</span><span>' + lmj_formatNumber(lmj_item.views) + ' 阅读 · ' + lmj_formatNumber(lmj_item.likes) + ' 赞</span></div></div></a>';
}

// 函数功能：生成统一的空状态或错误状态内容
function lmj_stateBlock(lmj_title, lmj_text, lmj_action) {
  return '<div class="lmj_state"><span class="lmj_state_rune">◇</span><h3>' + lmj_escape(lmj_title) + '</h3><p>' + lmj_escape(lmj_text) + '</p>' + (lmj_action || '') + '</div>';
}

// 函数功能：生成列表加载时的骨架屏
function lmj_skeletons(lmj_count) {
  return Array.from({ length: lmj_count || 3 }, function () {
    return '<div class="lmj_skeleton"><span></span><div><i></i><i></i><i></i></div></div>';
  }).join('');
}
