/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：全站搜索防抖、历史本地存储与结果分页
*/
'use strict';

var lmj_searchState = { keyword: '', page: 1, size: 6, total: 0 };
var lmj_historyKey = 'lmj_fullstack_search_history';

// 函数功能：读取本地保存的最近搜索关键词
function lmj_getSearchHistory() {
  try { return JSON.parse(localStorage.getItem(lmj_historyKey) || '[]'); } catch (lmj_error) { return []; }
}

// 函数功能：把有效关键词加入最近搜索并限制最多五条
function lmj_saveSearchHistory(lmj_keyword) {
  var lmj_history = lmj_getSearchHistory().filter(function (lmj_item) { return lmj_item !== lmj_keyword; });
  lmj_history.unshift(lmj_keyword);
  localStorage.setItem(lmj_historyKey, JSON.stringify(lmj_history.slice(0, 5)));
}

// 函数功能：渲染最近搜索和推荐关键词按钮
function lmj_renderSearchSuggestions() {
  var lmj_defaults = ['打野节奏', '辅助游走', '阿狸', '团战'];
  var lmj_history = lmj_getSearchHistory();
  var lmj_items = Array.from(new Set(lmj_history.concat(lmj_defaults))).slice(0, 6);
  lmj_byId('lmj_searchSuggestions').innerHTML = (lmj_history.length ? '<span class="lmj_muted">最近与推荐</span>' : '') + lmj_items.map(function (lmj_item) { return '<button type="button">' + lmj_escape(lmj_item) + '</button>'; }).join('');
}

// 函数功能：按当前关键词查询文章并渲染搜索状态
async function lmj_loadSearch() {
  var lmj_keyword = lmj_searchState.keyword.trim();
  var lmj_results = lmj_byId('lmj_searchResults');
  var lmj_pagination = lmj_byId('lmj_searchPagination');
  if (!lmj_keyword) {
    lmj_results.innerHTML = lmj_stateBlock('从一个关键词开始', '可搜索“打野”“阿狸”“辅助”或“团战”，结果会实时更新。');
    lmj_byId('lmj_searchSummary').textContent = '输入关键词后，将实时检索标题、摘要与正文。';
    lmj_pagination.hidden = true;
    return;
  }
  lmj_results.innerHTML = lmj_skeletons(2);
  var lmj_response = await lmj_request('/api/articles/search?kw=' + encodeURIComponent(lmj_keyword) + '&page=' + lmj_searchState.page + '&size=' + lmj_searchState.size);
  if (lmj_response.code !== 0) {
    lmj_results.innerHTML = lmj_stateBlock('搜索暂时不可用', lmj_response.msg);
    return;
  }
  lmj_searchState.total = Number(lmj_response.data.total);
  lmj_byId('lmj_searchSummary').innerHTML = '“<b>' + lmj_escape(lmj_keyword) + '</b>” 共找到 ' + lmj_searchState.total + ' 篇相关情报';
  lmj_results.innerHTML = lmj_response.data.list.length ? lmj_response.data.list.map(lmj_articleRow).join('') : lmj_stateBlock('没有找到完全匹配的内容', '换一个更短的关键词，或试试“打野”“辅助”“团战”。');
  if (lmj_searchState.page === 1 && lmj_searchState.total > 0) {
    lmj_saveSearchHistory(lmj_keyword);
    lmj_renderSearchSuggestions();
  }
  var lmj_pages = Math.max(1, Math.ceil(lmj_searchState.total / lmj_searchState.size));
  lmj_pagination.hidden = lmj_searchState.total === 0;
  lmj_byId('lmj_pageInfo').textContent = '第 ' + lmj_searchState.page + ' / ' + lmj_pages + ' 页';
  lmj_byId('lmj_prevPage').disabled = lmj_searchState.page <= 1;
  lmj_byId('lmj_nextPage').disabled = lmj_searchState.page >= lmj_pages;
}

// 函数功能：处理输入防抖并回到搜索结果第一页
function lmj_handleSearchInput(lmj_event) {
  lmj_searchState.keyword = lmj_event.target.value;
  lmj_searchState.page = 1;
  lmj_loadSearch();
}

// 函数功能：点击推荐关键词时同步输入框并立即搜索
function lmj_handleSuggestion(lmj_event) {
  var lmj_button = lmj_event.target.closest('button');
  if (!lmj_button) return;
  lmj_byId('lmj_searchInput').value = lmj_button.textContent;
  lmj_searchState.keyword = lmj_button.textContent;
  lmj_searchState.page = 1;
  lmj_loadSearch();
}

// 函数功能：初始化搜索页输入、推荐与分页事件
function lmj_initSearchPage() {
  var lmj_input = lmj_byId('lmj_searchInput');
  var lmj_initial = lmj_query('kw');
  lmj_input.value = lmj_initial;
  lmj_searchState.keyword = lmj_initial;
  lmj_input.addEventListener('input', lmj_debounce(lmj_handleSearchInput, 420));
  lmj_byId('lmj_searchSuggestions').addEventListener('click', lmj_handleSuggestion);
  lmj_byId('lmj_prevPage').addEventListener('click', function () { if (lmj_searchState.page > 1) { lmj_searchState.page -= 1; lmj_loadSearch(); } });
  lmj_byId('lmj_nextPage').addEventListener('click', function () { if (lmj_searchState.page * lmj_searchState.size < lmj_searchState.total) { lmj_searchState.page += 1; lmj_loadSearch(); } });
  lmj_renderSearchSuggestions();
  lmj_loadSearch();
}

document.addEventListener('DOMContentLoaded', lmj_initSearchPage);
