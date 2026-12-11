/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：详情页逻辑 — URL取id / 详情渲染 / 点赞收藏 / 相关推荐
*/

let lmj_articleId = null;

// 函数功能：从 URL 查询参数读取文章 id 并加载详情
async function lmj_loadDetail() {
  lmj_articleId = Number(lmj_query('id'));
  const lmj_main = document.getElementById('lmj_detail_main');
  if (!lmj_articleId || lmj_articleId <= 0) {
    lmj_main.innerHTML = '<div class="lmj_error_tip">缺少有效的文章编号，请从列表页进入。</div>';
    return;
  }
  lmj_main.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_a = await lmj_api('/api/articles/detail?id=' + lmj_articleId);
    document.title = lmj_a.title + ' - 掌上英雄联盟复刻';
    lmj_main.innerHTML = `
      <img class="lmj_detail_cover" src="${lmj_a.cover}" alt="${lmj_a.title}">
      <div class="lmj_detail_body">
        <h1>${lmj_a.title}</h1>
        <div class="lmj_detail_meta">
          <img src="images/commenter-3.jpg" alt="作者">
          <span>${lmj_a.author}</span>
          <span>${String(lmj_a.createdAt).slice(0, 10)}</span>
          <span>${lmj_a.views} 阅读</span>
          <span>${lmj_a.categoryName}</span>
        </div>
        <p class="lmj_detail_content">${lmj_a.content}</p>
      </div>
    `;
    lmj_renderActions(lmj_a);
    lmj_loadRecommend();
  } catch (lmj_error) {
    lmj_main.innerHTML = '<div class="lmj_error_tip">详情加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：渲染底部操作栏（点赞 / 收藏 / AI 助手 / 回首页）
function lmj_renderActions(lmj_a) {
  const lmj_user = lmj_getUser();
  const lmj_bar = document.getElementById('lmj_detail_actions');
  lmj_bar.innerHTML = `
    <button class="lmj_act" id="lmj_act_like">
      <i class="lmj_icon">&#xe606;</i><span>点赞 ${lmj_a.likes}</span>
    </button>
    <button class="lmj_act ${lmj_a.favorited ? 'is_on' : ''}" id="lmj_act_fav">
      <i class="lmj_icon">&#xe604;</i><span>收藏</span>
    </button>
    <a class="lmj_act" href="ai.html">
      <i class="lmj_icon">&#xe605;</i><span>AI 助手</span>
    </a>
    <a class="lmj_back_home" id="lmj_homeLink" href="index.html">返回首页</a>
  `;
  document.getElementById('lmj_act_like').addEventListener('click', async () => {
    try {
      const lmj_result = await lmj_api(`/api/articles/${lmj_articleId}/like`, { method: 'POST' });
      const lmj_node = document.querySelector('#lmj_act_like span');
      lmj_node.textContent = '点赞 ' + lmj_result.likes;
      lmj_toast('点赞成功');
    } catch (lmj_error) {
      lmj_toast(lmj_error.message);
    }
  });
  document.getElementById('lmj_act_fav').addEventListener('click', async () => {
    if (!lmj_getUser()) {
      lmj_toast('收藏前请先登录');
      setTimeout(() => {
        location.href = 'login.html';
      }, 1200);
      return;
    }
    try {
      const lmj_result = await lmj_api('/api/user/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ articleId: lmj_articleId })
      });
      document.getElementById('lmj_act_fav').classList.toggle('is_on', lmj_result.favorited);
      lmj_toast(lmj_result.favorited ? '已加入收藏' : '已取消收藏');
    } catch (lmj_error) {
      lmj_toast(lmj_error.message);
    }
  });
}

// 函数功能：加载并渲染相关推荐列表
async function lmj_loadRecommend() {
  const lmj_box = document.getElementById('lmj_detail_reco');
  try {
    const lmj_list = await lmj_api('/api/articles/recommend?id=' + lmj_articleId + '&limit=3');
    if (!lmj_list || lmj_list.length === 0) {
      return;
    }
    lmj_box.innerHTML = `
      <p class="lmj_section_title">相关推荐</p>
      <div class="lmj_es_videos">
        ${lmj_list.map((lmj_r) => `
          <a class="lmj_es_video" href="detail.html?id=${lmj_r.id}">
            <div class="lmj_feed_cover"><img src="${lmj_r.cover}" alt="${lmj_r.title}"></div>
            <p class="lmj_es_video_title">${lmj_r.title}</p>
          </a>
        `).join('')}
      </div>
    `;
    lmj_bindImageFallback(lmj_box);
  } catch (lmj_error) {
    lmj_box.innerHTML = '';
  }
}

document.addEventListener('DOMContentLoaded', lmj_loadDetail);
