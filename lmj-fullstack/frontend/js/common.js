/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：全站导航、页脚、滚动监听与公共交互
*/
'use strict';

// 函数功能：生成原创海克斯风格站点标志
function lmj_logoMark() {
  return '<svg class="lmj_logo_mark" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 2 44 13v26L24 50 4 39V13Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 8 38 16v20l-14 8-14-8V16Z" fill="currentColor" opacity=".12"/><path d="M17 15v21h15v-5H23V15Z" fill="currentColor"/></svg>';
}

// 函数功能：渲染桌面与移动端共用的站点页头
function lmj_renderHeader() {
  var lmj_header = lmj_byId('lmj_header');
  if (!lmj_header) return;
  var lmj_user = lmj_getUser();
  lmj_header.innerHTML = '<div class="lmj_header_inner">' +
    '<a class="lmj_brand" href="index.html" aria-label="掌上英雄联盟首页">' + lmj_logoMark() + '<span><b>掌上英雄联盟</b><small>RIFT NOTES</small></span></a>' +
    '<button class="lmj_menu_button" id="lmj_menuButton" type="button" aria-label="展开导航" aria-expanded="false"><i></i><i></i></button>' +
    '<nav class="lmj_nav" id="lmj_nav" aria-label="主导航">' +
    '<a data-nav="home" href="index.html">首页</a><a data-nav="list" href="list.html">峡谷资讯</a><a data-nav="news" href="news.html">技术观察</a><a data-nav="gallery" href="gallery.html">英雄图鉴</a><a data-nav="about" href="about.html">项目说明</a></nav>' +
    '<div class="lmj_header_actions"><a class="lmj_icon_link" href="search.html" aria-label="搜索"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></a>' +
    '<a class="lmj_account" id="lmj_accountLink" href="' + (lmj_user ? 'profile.html' : 'login.html') + '"><span>' + (lmj_user ? lmj_escape(lmj_user.username) : '登录') + '</span><i></i></a></div></div>';
}

// 函数功能：渲染页脚并展示作者、课程和关键验收入口
function lmj_renderFooter() {
  var lmj_footer = lmj_byId('lmj_footer');
  if (!lmj_footer) return;
  lmj_footer.innerHTML = '<div class="lmj_footer_main"><div class="lmj_footer_brand">' + lmj_logoMark() + '<div><b>把峡谷情报，做成真正可用的网站。</b><p>高级网页设计 I · 三级项目 · 路径 A</p></div></div>' +
    '<div class="lmj_footer_links"><a href="database.html">MySQL 连接验收</a><a href="admin.html">内容管理后台</a><a href="ai.html">AI 峡谷助手</a></div></div>' +
    '<div class="lmj_footer_bottom"><span>梁铭巨 · 24002120401</span><span>Native Web × Express × MySQL</span><span>© 2026 RIFT NOTES · 课程学习用途</span></div>';
}

// 函数功能：渲染窄屏底部导航
function lmj_renderMobileNav() {
  var lmj_nav = lmj_byId('lmj_mobileNav');
  if (!lmj_nav) return;
  lmj_nav.innerHTML = '<a data-nav="home" href="index.html"><i class="lmj_icon">&#xe600;</i><span>首页</span></a><a data-nav="list" href="list.html"><i class="lmj_icon">&#xe601;</i><span>资讯</span></a><a data-nav="search" href="search.html"><i class="lmj_icon">&#xe602;</i><span>搜索</span></a><a data-nav="ai" href="ai.html"><i class="lmj_icon">&#xe605;</i><span>AI 助手</span></a><a data-nav="profile" href="profile.html"><i class="lmj_icon">&#xe603;</i><span>我的</span></a>';
}

// 函数功能：根据页面类型同步高亮顶部与底部导航
function lmj_markNavigation() {
  var lmj_page = document.body.getAttribute('data-page') || '';
  document.querySelectorAll('[data-nav="' + lmj_page + '"]').forEach(function (lmj_link) {
    lmj_link.classList.add('lmj_is_active');
    lmj_link.setAttribute('aria-current', 'page');
  });
}

// 函数功能：实现移动端导航展开与关闭
function lmj_initMenu() {
  var lmj_button = lmj_byId('lmj_menuButton');
  var lmj_nav = lmj_byId('lmj_nav');
  if (!lmj_button || !lmj_nav) return;
  lmj_button.addEventListener('click', function () {
    var lmj_open = lmj_nav.classList.toggle('lmj_is_open');
    lmj_button.classList.toggle('lmj_is_open', lmj_open);
    lmj_button.setAttribute('aria-expanded', String(lmj_open));
  });
}

// 函数功能：监听滚动并控制页头质感与回到顶部按钮
function lmj_initScroll() {
  var lmj_top = lmj_byId('lmj_backTop');
  var lmj_ticking = false;
  // 函数功能：按当前滚动位置更新公共组件状态
  function lmj_updateScroll() {
    var lmj_y = window.scrollY || 0;
    var lmj_header = lmj_byId('lmj_header');
    if (lmj_header) lmj_header.classList.toggle('lmj_is_scrolled', lmj_y > 16);
    if (lmj_top) lmj_top.classList.toggle('lmj_is_show', lmj_y > 480);
    lmj_ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!lmj_ticking) {
      lmj_ticking = true;
      requestAnimationFrame(lmj_updateScroll);
    }
  }, { passive: true });
  if (lmj_top) lmj_top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  lmj_updateScroll();
}

// 函数功能：为所有页面设置统一的本地矢量站点图标
function lmj_setFavicon() {
  var lmj_link = document.createElement('link');
  lmj_link.rel = 'icon';
  lmj_link.type = 'image/svg+xml';
  lmj_link.href = 'images/favicon.svg';
  document.head.appendChild(lmj_link);
}

// 函数功能：初始化所有页面共享的界面和行为
function lmj_initCommon() {
  lmj_setFavicon();
  lmj_renderHeader();
  lmj_renderFooter();
  lmj_renderMobileNav();
  lmj_markNavigation();
  lmj_initMenu();
  lmj_initScroll();
  lmj_bindImageFallback();
}

document.addEventListener('DOMContentLoaded', lmj_initCommon);
