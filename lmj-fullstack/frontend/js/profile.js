/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：个人资料、收藏列表和退出登录
*/
'use strict';

// 函数功能：并行获取当前用户资料和收藏文章
async function lmj_loadProfile() {
  var lmj_results = await Promise.all([lmj_request('/api/user/profile'), lmj_request('/api/user/favorites')]);
  var lmj_profile = lmj_results[0];
  var lmj_favorites = lmj_results[1];
  if (lmj_profile.code !== 0) {
    lmj_clearSession();
    lmj_requireLogin();
    return;
  }
  var lmj_user = lmj_profile.data.user;
  lmj_saveSession(lmj_getToken(), lmj_user);
  lmj_byId('lmj_profileName').textContent = lmj_user.username;
  lmj_byId('lmj_profileEmail').textContent = lmj_user.email;
  lmj_byId('lmj_profileAvatar').textContent = lmj_user.username.slice(0, 1).toUpperCase();
  lmj_byId('lmj_profileRole').textContent = lmj_user.role === 'admin' ? 'ADMINISTRATOR' : 'SUMMONER';
  lmj_byId('lmj_favoriteCount').textContent = lmj_profile.data.favoriteCount;
  lmj_byId('lmj_adminEntry').hidden = lmj_user.role !== 'admin';
  if (lmj_favorites.code === 0) {
    lmj_byId('lmj_favoriteList').innerHTML = lmj_favorites.data.length ? lmj_favorites.data.map(lmj_articleRow).join('') : lmj_stateBlock('还没有收藏情报', '阅读文章时点击“收藏文章”，内容就会出现在这里。', '<a class="lmj_button" href="list.html">去发现好内容</a>');
  }
}

// 函数功能：退出服务端会话、清除本地令牌并返回首页
async function lmj_logout() {
  await lmj_request('/api/user/logout', { method: 'POST' });
  lmj_clearSession();
  lmj_toast('已安全退出登录');
  setTimeout(function () { location.href = 'index.html'; }, 400);
}

// 函数功能：初始化个人中心的鉴权与退出事件
function lmj_initProfilePage() {
  if (!lmj_requireLogin()) return;
  lmj_byId('lmj_logoutButton').addEventListener('click', lmj_logout);
  lmj_loadProfile();
}

document.addEventListener('DOMContentLoaded', lmj_initProfilePage);
