/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：文章详情、浏览量、点赞、收藏与相关推荐
*/
'use strict';

var lmj_detailState = { id: Number(lmj_query('id')) || 0, article: null };

// 函数功能：把文章数据安全地渲染到详情页各区域
function lmj_renderDetail(lmj_article) {
  lmj_detailState.article = lmj_article;
  document.title = lmj_article.title + ' · 掌上英雄联盟';
  var lmj_hero = lmj_byId('lmj_detailHero');
  lmj_hero.style.backgroundImage = 'url("' + String(lmj_article.cover).replace(/["\\\n\r]/g, '') + '")';
  lmj_byId('lmj_detailCategory').textContent = lmj_article.categoryName || '峡谷资讯';
  lmj_byId('lmj_detailTitle').textContent = lmj_article.title;
  lmj_byId('lmj_detailSummary').textContent = lmj_article.summary;
  lmj_byId('lmj_detailMeta').textContent = lmj_article.author + ' · ' + lmj_formatDate(lmj_article.createdAt, true) + ' · ' + lmj_formatNumber(lmj_article.views) + ' 阅读';
  var lmj_paragraph = document.createElement('p');
  lmj_paragraph.textContent = lmj_article.content;
  var lmj_content = lmj_byId('lmj_detailContent');
  lmj_content.innerHTML = '';
  lmj_content.appendChild(lmj_paragraph);
  lmj_byId('lmj_likeCount').textContent = lmj_article.likes;
  lmj_byId('lmj_favoriteButton').textContent = lmj_article.favorited ? '已收藏 · 点击取消' : '收藏文章';
}

// 函数功能：加载详情接口并处理无效 id 和不存在文章
async function lmj_loadDetail() {
  if (!lmj_detailState.id) {
    lmj_byId('lmj_detailTitle').textContent = '缺少文章参数';
    lmj_byId('lmj_detailSummary').textContent = '请从资讯列表选择一篇文章进入。';
    lmj_byId('lmj_detailContent').innerHTML = lmj_stateBlock('无法打开详情', '地址中需要包含有效的 id 参数。', '<a class="lmj_button" href="list.html">返回资讯列表</a>');
    return;
  }
  var lmj_response = await lmj_request('/api/articles/detail?id=' + lmj_detailState.id);
  if (lmj_response.code !== 0) {
    lmj_byId('lmj_detailTitle').textContent = '这篇情报暂时无法阅读';
    lmj_byId('lmj_detailSummary').textContent = lmj_response.msg;
    lmj_byId('lmj_detailContent').innerHTML = lmj_stateBlock('详情加载失败', lmj_response.msg, '<a class="lmj_button" href="list.html">返回资讯列表</a>');
    lmj_byId('lmj_likeButton').disabled = true;
    lmj_byId('lmj_favoriteButton').disabled = true;
    return;
  }
  lmj_renderDetail(lmj_response.data);
  lmj_loadRecommend();
}

// 函数功能：加载同分类优先的相关文章推荐
async function lmj_loadRecommend() {
  var lmj_response = await lmj_request('/api/articles/recommend?id=' + lmj_detailState.id + '&limit=4');
  if (lmj_response.code !== 0 || !lmj_response.data.length) {
    lmj_byId('lmj_recommendList').innerHTML = '<p class="lmj_muted">暂无相关推荐</p>';
    return;
  }
  lmj_byId('lmj_recommendList').innerHTML = lmj_response.data.map(function (lmj_item) {
    return '<a class="lmj_recommend_item" href="detail.html?id=' + Number(lmj_item.id) + '"><small>' + lmj_escape(lmj_item.categoryName) + '</small><h4>' + lmj_escape(lmj_item.title) + '</h4></a>';
  }).join('');
}

// 函数功能：提交一次文章点赞并同步界面计数
async function lmj_likeArticle() {
  var lmj_button = lmj_byId('lmj_likeButton');
  lmj_button.disabled = true;
  var lmj_response = await lmj_request('/api/articles/' + lmj_detailState.id + '/like', { method: 'POST' });
  if (lmj_response.code === 0) {
    lmj_byId('lmj_likeCount').textContent = lmj_response.data.likes;
    lmj_toast('感谢认可，这篇攻略已被点赞');
  } else {
    lmj_button.disabled = false;
    lmj_toast(lmj_response.msg, 'error');
  }
}

// 函数功能：登录后切换当前文章的收藏状态
async function lmj_toggleFavorite() {
  if (!lmj_requireLogin()) return;
  var lmj_response = await lmj_request('/api/user/favorites/toggle', { method: 'POST', body: { articleId: lmj_detailState.id } });
  if (lmj_response.code === 0) {
    lmj_detailState.article.favorited = lmj_response.data.favorited;
    lmj_byId('lmj_favoriteButton').textContent = lmj_response.data.favorited ? '已收藏 · 点击取消' : '收藏文章';
    lmj_toast(lmj_response.data.favorited ? '已加入个人收藏' : '已取消收藏');
  } else {
    lmj_toast(lmj_response.msg, 'error');
  }
}

// 函数功能：初始化详情页操作事件
function lmj_initDetailPage() {
  lmj_byId('lmj_likeButton').addEventListener('click', lmj_likeArticle);
  lmj_byId('lmj_favoriteButton').addEventListener('click', lmj_toggleFavorite);
  lmj_loadDetail();
}

document.addEventListener('DOMContentLoaded', lmj_initDetailPage);
