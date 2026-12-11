/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：发现页逻辑 — 轮播（触摸阻尼回弹）/ 赛程卡 / 瀑布流 / 赛事热议 / 粒子背景
*/

// 函数功能：渲染发现页分类 chips 行
function lmj_renderChips() {
  const lmj_chips = [
    { label: '综合', active: true },
    { label: '海斗4.0', dot: true },
    { label: '活动' },
    { label: '经典模式' },
    { label: '时刻点评' },
    { label: '同城' }
  ];
  document.getElementById('lmj_discover_chips').innerHTML = lmj_chips.map((lmj_c) => `
    <a class="lmj_chip ${lmj_c.active ? 'is_active' : ''}" href="javascript:;">
      ${lmj_c.label}${lmj_c.dot ? '<i class="lmj_dot"></i>' : ''}
    </a>
  `).join('');
}

// 函数功能：加载并渲染顶部轮播，支持自动播放与触摸滑动（带阻尼回弹）
async function lmj_initBanner() {
  const lmj_track = document.getElementById('lmj_banner_track');
  const lmj_dots = document.getElementById('lmj_banner_dots');
  let lmj_list;
  try {
    lmj_list = await lmj_api('/api/banners');
  } catch (lmj_error) {
    lmj_track.innerHTML = '<div class="lmj_error_tip">轮播加载失败：' + lmj_error.message + '</div>';
    return;
  }
  if (!lmj_list || lmj_list.length === 0) {
    return;
  }
  lmj_track.innerHTML = lmj_list.map((lmj_b) => `
    <a class="lmj_banner_item" href="${lmj_b.link}">
      <img src="${lmj_b.image}" alt="${lmj_b.title}">
      <img class="lmj_banner_logo" src="images/logo.png" alt="LOL">
      <span class="lmj_banner_age">16+</span>
      <div class="lmj_banner_info">
        <p class="lmj_banner_kicker">${lmj_b.subtitle}</p>
        <div class="lmj_banner_line">
          <h2>${lmj_b.title}</h2>
          <span class="lmj_banner_btn"><i class="lmj_banner_play">&#9654;</i>${lmj_b.buttonText}</span>
        </div>
      </div>
    </a>
  `).join('');
  lmj_dots.innerHTML = lmj_list.map(() => '<i></i>').join('');

  let lmj_index = 0;
  let lmj_timer = null;

  // 函数功能：按索引切换轮播并同步指示点
  function lmj_goTo(lmj_i, lmj_animate = true) {
    lmj_index = (lmj_i + lmj_list.length) % lmj_list.length;
    lmj_track.style.transition = lmj_animate ? 'transform .5s cubic-bezier(.4,0,.2,1)' : 'none';
    lmj_track.style.transform = `translateX(-${lmj_index * 100}%)`;
    lmj_dots.querySelectorAll('i').forEach((lmj_dot, lmj_di) => {
      lmj_dot.classList.toggle('is_on', lmj_di === lmj_index);
    });
  }

  // 函数功能：启动自动轮播定时器
  function lmj_play() {
    clearInterval(lmj_timer);
    lmj_timer = setInterval(() => lmj_goTo(lmj_index + 1), 3600);
  }

  // 函数功能：触摸滑动控制轮播，跟手位移带阻尼系数，松手回弹或翻页
  let lmj_startX = 0;
  let lmj_currentX = 0;
  let lmj_dragging = false;
  const lmj_banner = document.getElementById('lmj_banner');

  lmj_banner.addEventListener('touchstart', (lmj_e) => {
    lmj_dragging = true;
    lmj_startX = lmj_e.touches[0].clientX;
    lmj_currentX = lmj_startX;
    lmj_track.style.transition = 'none';
    clearInterval(lmj_timer);
  }, { passive: true });

  lmj_banner.addEventListener('touchmove', (lmj_e) => {
    if (!lmj_dragging) {
      return;
    }
    lmj_currentX = lmj_e.touches[0].clientX;
    const lmj_delta = (lmj_currentX - lmj_startX) * 0.55;
    lmj_track.style.transform = `translateX(calc(-${lmj_index * 100}% + ${lmj_delta}px))`;
  }, { passive: true });

  lmj_banner.addEventListener('touchend', () => {
    if (!lmj_dragging) {
      return;
    }
    lmj_dragging = false;
    const lmj_delta = lmj_currentX - lmj_startX;
    if (lmj_delta < -50) {
      lmj_goTo(lmj_index + 1);
    } else if (lmj_delta > 50) {
      lmj_goTo(lmj_index - 1);
    } else {
      lmj_goTo(lmj_index);
    }
    lmj_play();
  });

  lmj_goTo(0, false);
  lmj_play();
}

// 函数功能：加载并渲染赛程比分卡（前两场）
async function lmj_initMatches() {
  const lmj_box = document.getElementById('lmj_matches');
  try {
    const lmj_list = await lmj_api('/api/matches');
    lmj_box.innerHTML = lmj_list.slice(0, 2).map((lmj_m) => `
      <article class="lmj_match_card">
        <div class="lmj_match_head">${lmj_m.event}</div>
        <div class="lmj_match_body">
          <div class="lmj_match_team">
            <img src="${lmj_m.logoA}" alt="${lmj_m.teamA}"><span>${lmj_m.teamA}</span>
          </div>
          <div class="lmj_match_score"><span class="${lmj_m.scoreA >= lmj_m.scoreB ? 'lmj_win' : ''}">${lmj_m.scoreA}</span> : <span class="${lmj_m.scoreB > lmj_m.scoreA ? 'lmj_win' : ''}">${lmj_m.scoreB}</span></div>
          <div class="lmj_match_team">
            <img src="${lmj_m.logoB}" alt="${lmj_m.teamB}"><span>${lmj_m.teamB}</span>
          </div>
        </div>
        <div class="lmj_match_foot">
          <span class="lmj_match_status ${lmj_m.status !== '未开始' ? 'is_live' : ''}">${lmj_m.status === '未开始' ? lmj_m.timeText : lmj_m.status}</span>
        </div>
      </article>
    `).join('');
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">赛程加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：加载文章数据并渲染双列瀑布流，右列插入赛事热议块
async function lmj_initFeed() {
  const lmj_feed = document.getElementById('lmj_feed');
  try {
    const lmj_page = await lmj_api('/api/articles/list?page=1&size=6');
    const lmj_articles = lmj_page.list || [];
    const lmj_left = [];
    const lmj_right = [];
    lmj_articles.forEach((lmj_a, lmj_i) => {
      (lmj_i % 2 === 0 ? lmj_left : lmj_right).push(`
        <a class="lmj_feed_card" href="detail.html?id=${lmj_a.id}">
          <div class="lmj_feed_cover">
            <img src="${lmj_a.cover}" alt="${lmj_a.title}">
            ${lmj_a.isTop ? '<span class="lmj_feed_top">置顶</span>' : ''}
          </div>
          <div class="lmj_feed_body">
            <p class="lmj_feed_title">${lmj_a.title}</p>
            <div class="lmj_feed_meta">
              <img src="${lmj_a.id % 2 === 0 ? 'images/avatar-1.jpg' : 'images/commenter-2.jpg'}" alt="作者">
              <span>${lmj_a.author}</span>
              <span class="lmj_feed_like"><i class="lmj_icon" style="font-size:.72rem;">&#xe606;</i>${lmj_a.likes}</span>
            </div>
          </div>
        </a>
      `);
    });

    let lmj_hotHtml = '<div class="lmj_empty" style="padding:20px 0;">热议加载中…</div>';
    lmj_feed.innerHTML = `
      <div class="lmj_feed_col">${lmj_left.join('')}</div>
      <div class="lmj_feed_col">
        <div id="lmj_hot_block_slot"></div>
        ${lmj_right.join('')}
      </div>
    `;

    // 函数功能：渲染赛事热议块（帖子轮换展示）
    async function lmj_renderHot() {
      const lmj_slot = document.getElementById('lmj_hot_block_slot');
      try {
        const lmj_posts = await lmj_api('/api/esports/list?type=discuss');
        if (!lmj_posts || lmj_posts.length === 0) {
          lmj_slot.innerHTML = '';
          return;
        }
        const lmj_p = lmj_posts[Math.floor(Math.random() * lmj_posts.length)];
        lmj_slot.innerHTML = `
          <section class="lmj_hot_block">
            <div class="lmj_hot_head"><i class="lmj_icon">&#xe606;</i>赛事热议</div>
            <div class="lmj_hot_post">
              <div class="lmj_hot_user">
                <img src="${lmj_p.image || 'images/commenter-1.jpg'}" alt="${lmj_p.author}">
                <span>${lmj_p.author}&nbsp;&nbsp;${lmj_p.dateText}</span>
              </div>
              <p class="lmj_hot_text">${lmj_p.content}</p>
              <p class="lmj_hot_src">${lmj_p.title}</p>
              <div class="lmj_hot_foot">
                <span class="lmj_feed_like"><i class="lmj_icon" style="font-size:.8rem;">&#xe606;</i>${lmj_p.likes}</span>
                <span style="margin-left:auto;color:var(--lmj-accent);">前往讨论 ›</span>
              </div>
            </div>
          </section>
        `;
        lmj_bindImageFallback(lmj_slot);
      } catch (lmj_error) {
        lmj_slot.innerHTML = '';
      }
    }
    lmj_renderHot();
  } catch (lmj_error) {
    lmj_feed.innerHTML = '<div class="lmj_error_tip">内容加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：绘制发现页星尘粒子背景动画（Canvas）
function lmj_initParticles() {
  const lmj_canvas = document.getElementById('lmj_particles');
  const lmj_ctx = lmj_canvas.getContext('2d');
  let lmj_w = 0;
  let lmj_h = 0;
  let lmj_particles = [];

  // 函数功能：按视口尺寸重建粒子集合
  function lmj_resize() {
    lmj_w = lmj_canvas.width = window.innerWidth;
    lmj_h = lmj_canvas.height = window.innerHeight;
    lmj_particles = Array.from({ length: Math.min(42, Math.floor(lmj_w / 9)) }, () => ({
      x: Math.random() * lmj_w,
      y: Math.random() * lmj_h,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(Math.random() * 0.3 + 0.08),
      alpha: Math.random() * 0.35 + 0.08
    }));
  }

  // 函数功能：逐帧绘制粒子上浮动画
  function lmj_draw() {
    lmj_ctx.clearRect(0, 0, lmj_w, lmj_h);
    lmj_particles.forEach((lmj_p) => {
      lmj_p.x += lmj_p.vx;
      lmj_p.y += lmj_p.vy;
      if (lmj_p.y < -6) {
        lmj_p.y = lmj_h + 6;
        lmj_p.x = Math.random() * lmj_w;
      }
      lmj_ctx.beginPath();
      lmj_ctx.arc(lmj_p.x, lmj_p.y, lmj_p.r, 0, Math.PI * 2);
      lmj_ctx.fillStyle = `rgba(46,230,200,${lmj_p.alpha})`;
      lmj_ctx.fill();
    });
    requestAnimationFrame(lmj_draw);
  }

  window.addEventListener('resize', lmj_resize);
  lmj_resize();
  lmj_draw();
}

// 函数功能：发现页入口初始化
function lmj_initIndexPage() {
  lmj_renderTopbar('discover');
  lmj_renderTabbar('home');
  lmj_renderChips();
  lmj_initParticles();
  lmj_initBanner();
  lmj_initMatches();
  lmj_initFeed();
}

document.addEventListener('DOMContentLoaded', lmj_initIndexPage);
