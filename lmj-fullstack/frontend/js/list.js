/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：资讯分类、排序、接口分页与热门排行
*/
'use strict';

var lmj_listState = { page: 1, size: 6, total: 0, categoryId: Number(lmj_query('categoryId')) || 0, sort: lmj_query('sort') || 'new' };

// 函数功能：加载资讯分类并构建可点击筛选项
async function lmj_loadCategories() {
  var lmj_response = await lmj_request('/api/categories/list');
  if (lmj_response.code !== 0) return;
  var lmj_filters = lmj_byId('lmj_categoryFilters');
  lmj_filters.innerHTML = '<button class="lmj_chip" data-category="0" type="button">全部</button>' + lmj_response.data.map(function (lmj_item) {
    return '<button class="lmj_chip" data-category="' + Number(lmj_item.id) + '" type="button">' + lmj_escape(lmj_item.name) + '</button>';
  }).join('');
  lmj_syncListFilters();
}

// 函数功能：同步分类和排序按钮的选中状态
function lmj_syncListFilters() {
  document.querySelectorAll('[data-category]').forEach(function (lmj_button) {
    lmj_button.classList.toggle('lmj_is_active', Number(lmj_button.dataset.category) === lmj_listState.categoryId);
  });
  document.querySelectorAll('[data-sort]').forEach(function (lmj_button) {
    lmj_button.classList.toggle('lmj_is_active', lmj_button.dataset.sort === lmj_listState.sort);
  });
}

// 函数功能：按当前筛选状态查询文章分页并渲染结果
async function lmj_loadArticles() {
  var lmj_list = lmj_byId('lmj_articleList');
  lmj_list.innerHTML = lmj_skeletons(3);
  var lmj_path = '/api/articles/list?page=' + lmj_listState.page + '&size=' + lmj_listState.size + '&categoryId=' + lmj_listState.categoryId + '&sort=' + encodeURIComponent(lmj_listState.sort);
  var lmj_response = await lmj_request(lmj_path);
  if (lmj_response.code !== 0) {
    lmj_list.innerHTML = lmj_stateBlock('资讯加载失败', lmj_response.msg, '<button class="lmj_button lmj_button_ghost" id="lmj_retryList" type="button">重新加载</button>');
    lmj_byId('lmj_retryList').addEventListener('click', lmj_loadArticles);
    return;
  }
  lmj_listState.total = Number(lmj_response.data.total);
  lmj_list.innerHTML = lmj_response.data.list.length ? lmj_response.data.list.map(lmj_articleRow).join('') : lmj_stateBlock('这个分类还没有内容', '切换到其他分类，或进入后台发布新文章。');
  var lmj_pages = Math.max(1, Math.ceil(lmj_listState.total / lmj_listState.size));
  lmj_byId('lmj_pageInfo').textContent = '第 ' + lmj_listState.page + ' / ' + lmj_pages + ' 页 · 共 ' + lmj_listState.total + ' 篇';
  lmj_byId('lmj_prevPage').disabled = lmj_listState.page <= 1;
  lmj_byId('lmj_nextPage').disabled = lmj_listState.page >= lmj_pages;
  lmj_syncListFilters();
}

// 函数功能：加载右侧本周热读排行
async function lmj_loadHotList() {
  var lmj_response = await lmj_request('/api/articles/list?page=1&size=4&sort=hot');
  if (lmj_response.code !== 0) return;
  lmj_byId('lmj_hotList').innerHTML = lmj_response.data.list.map(function (lmj_item, lmj_index) {
    return '<a class="lmj_rank_item" href="detail.html?id=' + Number(lmj_item.id) + '"><b>' + String(lmj_index + 1).padStart(2, '0') + '</b><span>' + lmj_escape(lmj_item.title) + '</span></a>';
  }).join('');
}

// 函数功能：处理分类点击并回到第一页
function lmj_handleCategoryClick(lmj_event) {
  var lmj_button = lmj_event.target.closest('[data-category]');
  if (!lmj_button) return;
  lmj_listState.categoryId = Number(lmj_button.dataset.category);
  lmj_listState.page = 1;
  lmj_loadArticles();
}

// 函数功能：处理排序方式切换
function lmj_handleSortClick(lmj_event) {
  var lmj_button = lmj_event.target.closest('[data-sort]');
  if (!lmj_button) return;
  lmj_listState.sort = lmj_button.dataset.sort;
  lmj_listState.page = 1;
  lmj_loadArticles();
}

// 函数功能：绑定列表页筛选与分页事件
function lmj_initListEvents() {
  lmj_byId('lmj_categoryFilters').addEventListener('click', lmj_handleCategoryClick);
  lmj_byId('lmj_sortFilters').addEventListener('click', lmj_handleSortClick);
  lmj_byId('lmj_prevPage').addEventListener('click', function () { if (lmj_listState.page > 1) { lmj_listState.page -= 1; lmj_loadArticles(); window.scrollTo({ top: 300, behavior: 'smooth' }); } });
  lmj_byId('lmj_nextPage').addEventListener('click', function () { if (lmj_listState.page * lmj_listState.size < lmj_listState.total) { lmj_listState.page += 1; lmj_loadArticles(); window.scrollTo({ top: 300, behavior: 'smooth' }); } });
}

// 函数功能：初始化资讯列表页
function lmj_initListPage() {
  lmj_initListEvents();
  lmj_loadCategories();
  lmj_loadArticles();
  lmj_loadHotList();
}

document.addEventListener('DOMContentLoaded', lmj_initListPage);
