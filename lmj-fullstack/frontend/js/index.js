/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：首页实时数据、焦点资讯与响应式 Canvas 粒子动画
*/
'use strict';

var lmj_homeState = { articles: [], leadIndex: 0, timer: null, touchX: 0 };

// 函数功能：渲染当前焦点文章及可点击的轮播序号
function lmj_renderLeadStory() {
  var lmj_first = lmj_homeState.articles[lmj_homeState.leadIndex];
  var lmj_count = Math.min(3, lmj_homeState.articles.length);
  var lmj_controls = Array.from({ length: lmj_count }, function (lmj_item, lmj_index) {
    return '<button class="' + (lmj_index === lmj_homeState.leadIndex ? 'lmj_is_active' : '') + '" data-lead="' + lmj_index + '" type="button" aria-label="查看第 ' + (lmj_index + 1) + ' 篇焦点">' + String(lmj_index + 1).padStart(2, '0') + '</button>';
  }).join('');
  lmj_byId('lmj_leadStory').innerHTML = '<a class="lmj_lead_media" href="detail.html?id=' + Number(lmj_first.id) + '"><img src="' + lmj_escape(lmj_first.cover) + '" alt="' + lmj_escape(lmj_first.title) + '"></a>' +
    '<div class="lmj_lead_copy"><span class="lmj_eyebrow">' + lmj_escape(lmj_first.categoryName || '编辑精选') + '</span><h2>' + lmj_escape(lmj_first.title) + '</h2><p>' + lmj_escape(lmj_first.summary) + '</p><div class="lmj_story_meta"><span>' + lmj_escape(lmj_first.author) + '</span><span>' + lmj_formatDate(lmj_first.createdAt) + ' · ' + lmj_formatNumber(lmj_first.views) + ' 阅读</span></div><a class="lmj_text_link" href="detail.html?id=' + Number(lmj_first.id) + '">阅读完整情报</a></div><div class="lmj_lead_controls"><span>焦点轮播</span>' + lmj_controls + '</div>';
}

// 函数功能：启动焦点文章定时轮播，减少动画偏好下只保留手动切换
function lmj_startLeadCarousel() {
  clearInterval(lmj_homeState.timer);
  if (lmj_homeState.articles.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lmj_homeState.timer = setInterval(function () {
    lmj_homeState.leadIndex = (lmj_homeState.leadIndex + 1) % Math.min(3, lmj_homeState.articles.length);
    lmj_renderLeadStory();
  }, 4000);
}

// 函数功能：渲染首页焦点轮播与编辑精选内容
function lmj_renderHomeArticles(lmj_articles) {
  var lmj_lead = lmj_byId('lmj_leadStory');
  var lmj_grid = lmj_byId('lmj_storyGrid');
  if (!lmj_articles.length) {
    lmj_lead.innerHTML = lmj_stateBlock('暂无焦点内容', '请先在管理后台发布一篇文章。');
    lmj_grid.innerHTML = '';
    return;
  }
  lmj_homeState.articles = lmj_articles;
  lmj_homeState.leadIndex = 0;
  lmj_renderLeadStory();
  lmj_startLeadCarousel();
  lmj_grid.innerHTML = lmj_articles.slice(1, 7).map(lmj_articleCard).join('');
}

// 函数功能：处理焦点轮播序号点击并重新启动播放节奏
function lmj_handleLeadClick(lmj_event) {
  var lmj_button = lmj_event.target.closest('[data-lead]');
  if (!lmj_button) return;
  lmj_homeState.leadIndex = Number(lmj_button.dataset.lead);
  lmj_renderLeadStory();
  lmj_startLeadCarousel();
}

// 函数功能：记录移动端焦点轮播的触摸起点
function lmj_handleLeadTouchStart(lmj_event) {
  lmj_homeState.touchX = lmj_event.touches[0].clientX;
}

// 函数功能：根据横向滑动距离切换上一篇或下一篇焦点文章
function lmj_handleLeadTouchEnd(lmj_event) {
  var lmj_delta = lmj_event.changedTouches[0].clientX - lmj_homeState.touchX;
  if (Math.abs(lmj_delta) < 50) return;
  var lmj_count = Math.min(3, lmj_homeState.articles.length);
  lmj_homeState.leadIndex = (lmj_homeState.leadIndex + (lmj_delta < 0 ? 1 : -1) + lmj_count) % lmj_count;
  lmj_renderLeadStory();
  lmj_startLeadCarousel();
}

// 函数功能：并行加载首页统计和最新文章并处理异常状态
async function lmj_loadHome() {
  var lmj_results = await Promise.all([
    lmj_request('/api/site/overview'),
    lmj_request('/api/articles/list?page=1&size=7&sort=new')
  ]);
  var lmj_overview = lmj_results[0];
  var lmj_articles = lmj_results[1];
  if (lmj_overview.code === 0) {
    lmj_byId('lmj_statArticles').textContent = lmj_overview.data.articles;
    lmj_byId('lmj_statViews').textContent = lmj_formatNumber(lmj_overview.data.views);
    lmj_byId('lmj_statUsers').textContent = lmj_overview.data.users;
  }
  if (lmj_articles.code === 0) {
    lmj_renderHomeArticles(lmj_articles.data.list);
  } else {
    console.error('[首页] 文章加载失败', lmj_articles.msg);
    lmj_byId('lmj_leadStory').innerHTML = lmj_stateBlock('暂时无法读取内容', lmj_articles.msg, '<a class="lmj_button lmj_button_ghost" href="database.html">检查数据库连接</a>');
    lmj_byId('lmj_storyGrid').innerHTML = '';
  }
}

// 函数功能：初始化随屏幕尺寸变化的海克斯粒子连线背景
function lmj_initHeroCanvas() {
  var lmj_canvas = lmj_byId('lmj_heroCanvas');
  if (!lmj_canvas) return;
  var lmj_context = lmj_canvas.getContext('2d');
  var lmj_particles = [];
  var lmj_width = 0;
  var lmj_height = 0;
  var lmj_frame = 0;
  var lmj_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 函数功能：根据实际显示尺寸重建粒子与高分辨率画布
  function lmj_resizeCanvas() {
    var lmj_rect = lmj_canvas.getBoundingClientRect();
    var lmj_ratio = Math.min(window.devicePixelRatio || 1, 2);
    lmj_width = lmj_rect.width;
    lmj_height = lmj_rect.height;
    lmj_canvas.width = Math.round(lmj_width * lmj_ratio);
    lmj_canvas.height = Math.round(lmj_height * lmj_ratio);
    lmj_context.setTransform(lmj_ratio, 0, 0, lmj_ratio, 0, 0);
    var lmj_count = Math.max(20, Math.min(58, Math.floor(lmj_width / 24)));
    lmj_particles = Array.from({ length: lmj_count }, function () {
      return { x: Math.random() * lmj_width, y: Math.random() * lmj_height, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.3 + .4 };
    });
  }

  // 函数功能：逐帧绘制金色节点与邻近连线
  function lmj_drawCanvas() {
    lmj_context.clearRect(0, 0, lmj_width, lmj_height);
    for (var lmj_i = 0; lmj_i < lmj_particles.length; lmj_i += 1) {
      var lmj_point = lmj_particles[lmj_i];
      if (!lmj_reduced) {
        lmj_point.x += lmj_point.vx;
        lmj_point.y += lmj_point.vy;
        if (lmj_point.x < 0 || lmj_point.x > lmj_width) lmj_point.vx *= -1;
        if (lmj_point.y < 0 || lmj_point.y > lmj_height) lmj_point.vy *= -1;
      }
      lmj_context.beginPath();
      lmj_context.arc(lmj_point.x, lmj_point.y, lmj_point.r, 0, Math.PI * 2);
      lmj_context.fillStyle = lmj_i % 5 === 0 ? 'rgba(56,184,174,.7)' : 'rgba(201,170,107,.65)';
      lmj_context.fill();
      for (var lmj_j = lmj_i + 1; lmj_j < lmj_particles.length; lmj_j += 1) {
        var lmj_other = lmj_particles[lmj_j];
        var lmj_distance = Math.hypot(lmj_point.x - lmj_other.x, lmj_point.y - lmj_other.y);
        if (lmj_distance < 115) {
          lmj_context.beginPath();
          lmj_context.moveTo(lmj_point.x, lmj_point.y);
          lmj_context.lineTo(lmj_other.x, lmj_other.y);
          lmj_context.strokeStyle = 'rgba(201,170,107,' + ((1 - lmj_distance / 115) * .18) + ')';
          lmj_context.stroke();
        }
      }
    }
    if (!lmj_reduced) lmj_frame = requestAnimationFrame(lmj_drawCanvas);
  }

  // 函数功能：在窗口尺寸变化后重绘画布
  function lmj_handleResize() {
    cancelAnimationFrame(lmj_frame);
    lmj_resizeCanvas();
    lmj_drawCanvas();
  }

  window.addEventListener('resize', lmj_debounce(lmj_handleResize, 180));
  lmj_resizeCanvas();
  lmj_drawCanvas();
}

// 函数功能：启动首页数据请求与 Canvas 动画
function lmj_initHomePage() {
  lmj_byId('lmj_leadStory').addEventListener('click', lmj_handleLeadClick);
  lmj_byId('lmj_leadStory').addEventListener('touchstart', lmj_handleLeadTouchStart, { passive: true });
  lmj_byId('lmj_leadStory').addEventListener('touchend', lmj_handleLeadTouchEnd, { passive: true });
  lmj_loadHome();
  lmj_initHeroCanvas();
}

document.addEventListener('DOMContentLoaded', lmj_initHomePage);
