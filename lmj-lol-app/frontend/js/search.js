/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：搜索页逻辑 — 关键字搜索（防抖）与结果渲染
*/

let lmj_searchTimer = null;

// 函数功能：调用搜索接口并渲染结果卡片
async function lmj_runSearch(lmj_keyword) {
  const lmj_box = document.getElementById('lmj_search_results');
  if (!lmj_keyword) {
    lmj_box.innerHTML = '';
    return;
  }
  lmj_box.innerHTML = '<p class="lmj_loading">搜索中</p>';
  try {
    const lmj_page = await lmj_api('/api/articles/search?keyword=' + encodeURIComponent(lmj_keyword) + '&size=12');
    const lmj_list = lmj_page.list || [];
    if (lmj_list.length === 0) {
      lmj_box.innerHTML = '<div class="lmj_empty"><img src="images/mascot.png" alt="无结果"><p>没有找到相关内容，换个关键词试试</p></div>';
      return;
    }
    lmj_box.innerHTML = lmj_list.map((lmj_r) => `
      <a class="lmj_feed_card" href="detail.html?id=${lmj_r.id}">
        <div class="lmj_feed_cover"><img src="${lmj_r.cover}" alt="${lmj_r.title}"></div>
        <div class="lmj_feed_body">
          <p class="lmj_feed_title">${lmj_r.title}</p>
          <p class="lmj_feed_meta"><span>${lmj_r.author}</span><span>${lmj_r.categoryName}</span><span>${lmj_r.views} 阅读</span></p>
        </div>
      </a>
    `).join('');
    lmj_bindImageFallback(lmj_box);
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">搜索失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：绑定搜索输入防抖与按钮事件
function lmj_bindSearchEvents() {
  const lmj_input = document.getElementById('lmj_search_input');
  const lmj_btn = document.getElementById('lmj_search_btn');
  lmj_input.addEventListener('input', () => {
    clearTimeout(lmj_searchTimer);
    lmj_searchTimer = setTimeout(() => lmj_runSearch(lmj_input.value.trim()), 450);
  });
  lmj_btn.addEventListener('click', () => lmj_runSearch(lmj_input.value.trim()));
}

// 函数功能：搜索页入口初始化
function lmj_initSearchPage() {
  lmj_renderTopbar('discover');
  lmj_renderTabbar('home');
  lmj_bindSearchEvents();
  const lmj_initial = lmj_query('keyword');
  if (lmj_initial) {
    document.getElementById('lmj_search_input').value = lmj_initial;
    lmj_runSearch(lmj_initial);
  }
}

document.addEventListener('DOMContentLoaded', lmj_initSearchPage);
