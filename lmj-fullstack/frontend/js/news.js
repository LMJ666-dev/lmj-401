/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：科技新闻接口读取与编辑部式列表渲染
*/
'use strict';

// 函数功能：将新闻数组渲染为首篇焦点与后续双列列表
function lmj_renderNews(lmj_items) {
  var lmj_container = lmj_byId('lmj_newsContent');
  if (!lmj_items.length) {
    lmj_container.innerHTML = lmj_stateBlock('新闻表暂时为空', '请执行 database.sql 中的新闻种子数据后刷新。');
    return;
  }
  var lmj_first = lmj_items[0];
  var lmj_feature = '<article class="lmj_news_feature"><div class="lmj_news_feature_media"><img src="' + lmj_escape(lmj_first.coverImg) + '" alt="' + lmj_escape(lmj_first.title) + '"></div><div class="lmj_news_feature_copy"><span class="lmj_news_meta">最新发布 · ' + lmj_escape(lmj_first.source) + ' · ' + lmj_formatDate(lmj_first.publishTime) + '</span><h2>' + lmj_escape(lmj_first.title) + '</h2><p>' + lmj_escape(lmj_first.summary) + '</p><p>' + lmj_escape(lmj_first.content) + '</p></div></article>';
  var lmj_grid = '<div class="lmj_news_grid">' + lmj_items.slice(1).map(function (lmj_item) {
    return '<article class="lmj_news_item"><img src="' + lmj_escape(lmj_item.coverImg) + '" alt="' + lmj_escape(lmj_item.title) + '" loading="lazy"><div><span class="lmj_news_meta">' + lmj_escape(lmj_item.source) + ' · ' + lmj_formatDate(lmj_item.publishTime) + '</span><h3>' + lmj_escape(lmj_item.title) + '</h3><p>' + lmj_escape(lmj_item.summary) + '</p></div></article>';
  }).join('') + '</div>';
  lmj_container.innerHTML = lmj_feature + lmj_grid;
}

// 函数功能：请求真实新闻接口并提供加载失败重试
async function lmj_loadNews() {
  lmj_byId('lmj_newsApi').textContent = new URL('/api/news', location.href).href;
  var lmj_response = await lmj_request('/api/news');
  if (lmj_response.code === 0) {
    lmj_renderNews(lmj_response.data);
  } else {
    console.error('[新闻页] 数据加载失败', lmj_response.msg);
    lmj_byId('lmj_newsContent').innerHTML = lmj_stateBlock('无法读取技术观察', lmj_response.msg, '<button class="lmj_button lmj_button_ghost" id="lmj_retryNews" type="button">重新请求接口</button>');
    lmj_byId('lmj_retryNews').addEventListener('click', lmj_loadNews);
  }
}

document.addEventListener('DOMContentLoaded', lmj_loadNews);
